import { Data, Effect, Either } from "effect";
import { decodeCriticVerdict } from "@withavi/schema";
import {
  checkRecipe,
  contentHash,
  defaultRecipes,
  makeEvent,
  nearestDistance,
  project,
  roundsFor,
  type Recipe,
  type Rulebook,
  type StoredEvent,
} from "@withavi/shared";
import type { Budget } from "./budget";
import { critique as mockCritique } from "./critic";
import { mockRecipes } from "./generate";
import { EventStore } from "./store";
import { tasteRules } from "./taste";

export class ModelMismatch extends Data.TaggedError("ModelMismatch")<{
  readonly generator: string;
  readonly critic: string;
}> {}

export type CycleReport = {
  readonly status: "ran" | "stopped";
  readonly reason: string;
  readonly slot: Recipe["slot"] | null;
  readonly variantIds: readonly string[];
};

export type CycleDeps = {
  readonly budget: Budget;
  readonly rulebook: Rulebook;
  readonly program: { readonly slot: Recipe["slot"] | "auto"; readonly divergence: string };
  readonly now: Date;
  readonly actor: string;
  readonly killSwitch: boolean;
  readonly generatorModel: string;
  readonly criticModel: string;
  readonly generate: (input: Parameters<typeof mockRecipes>[0]) => Recipe[] | Promise<Recipe[]>;
  readonly critique: (
    recipe: Recipe,
    tasteItems: readonly string[],
  ) => unknown | Promise<unknown>;
};

const stopped = (
  reason: string,
  slot: Recipe["slot"] | null,
  now: Date,
  actor: string,
  provenance: Record<string, unknown>,
) =>
  makeEvent({
    kind: "loop.stopped",
    entityId: slot,
    parentId: null,
    actor,
    ts: now.toISOString(),
    provenance,
    payload: { reason, slot },
  });

export const runCycle = (deps: CycleDeps) =>
  Effect.gen(function* () {
    if (deps.generatorModel === deps.criticModel) {
      return yield* new ModelMismatch({
        generator: deps.generatorModel,
        critic: deps.criticModel,
      });
    }
    const store = yield* EventStore;
    const provenance = {
      generator: deps.generatorModel,
      critic: deps.criticModel,
      rulebook: "1.0.0",
    };
    const halt = (reason: string, slot: Recipe["slot"] | null) =>
      store.append(stopped(reason, slot, deps.now, deps.actor, provenance)).pipe(
        Effect.as({ status: "stopped" as const, reason, slot, variantIds: [] as string[] }),
      );

    if (deps.killSwitch) return yield* halt("kill-switch", null);

    const prior = yield* store.list;
    const day = deps.now.toISOString().slice(0, 10);
    const today = prior.filter((event) => event.kind === "variant.generated" && event.ts.startsWith(day));
    if (today.length >= deps.budget.maxVariantsPerDay) return yield* halt("budget", null);

    const state = project(prior);
    const slot = chooseSlot(deps.program.slot, state);
    const yes = state.variants.find((variant) => variant.slot === slot && variant.pick?.vote === "yes");
    if (yes && !yes.promoted) {
      yield* store.append(promotedEvent(yes.id, slot, deps, provenance));
      return yield* halt("human-pick", slot);
    }
    const reason = stopReason(state, slot, deps.budget);
    if (reason) return yield* halt(reason, slot);

    yield* store.append(makeEvent({
      kind: "loop.started",
      entityId: slot,
      parentId: null,
      actor: deps.actor,
      ts: deps.now.toISOString(),
      provenance,
      payload: { slot, generation: roundsFor(state, slot) + 1 },
    }));

    const generation = roundsFor(state, slot) + 1;
    const incumbent = state.trunkIds[slot]
      ? state.variants.find((variant) => variant.id === state.trunkIds[slot])?.recipe ?? defaultRecipes[slot]
      : defaultRecipes[slot];
    const recipes = yield* Effect.promise(async () =>
      deps.generate({
        slot,
        generation,
        count: deps.budget.variantsPerRound,
        divergence: deps.program.divergence,
        parent: incumbent,
      }),
    );
    if (recipes.length === 0) return yield* halt("model-empty", slot);

    const ids: string[] = [];
    let best: { id: string; score: number } | null = null;
    for (const [index, recipe] of recipes.entries()) {
      const entityId = contentHash({ slot, generation, index, recipe });
      yield* store.append(makeEvent({
        kind: "variant.generated",
        entityId,
        parentId: state.trunkIds[slot] ?? null,
        actor: deps.actor,
        ts: deps.now.toISOString(),
        provenance,
        payload: { slot, generation, index, recipe },
      }));
      ids.push(entityId);
      const failures = checkRecipe(recipe, deps.rulebook);
      yield* store.append(makeEvent({
        kind: "variant.gated",
        entityId,
        parentId: null,
        actor: "referee",
        ts: deps.now.toISOString(),
        provenance,
        payload: { pass: failures.length === 0, failures: failures.map((failure) => failure.detail) },
      }));
      if (failures.length > 0) continue;
      const others = [
        ...state.variants.filter((variant) => variant.slot === slot).map((variant) => variant.recipe),
        incumbent,
      ];
      const novelty = nearestDistance(recipe, others);
      const nearCopy = novelty < deps.budget.noveltyMinDistance;
      if (nearCopy) {
        yield* store.append(scored(entityId, deps, provenance, null, novelty, true));
        continue;
      }
      const rubric = [...tasteRules, ...deps.rulebook.tasteLines];
      const raw = yield* Effect.promise(async () => deps.critique(recipe, rubric));
      const decoded = decodeCriticVerdict(raw);
      if (Either.isLeft(decoded)) {
        yield* store.append(makeEvent({
          kind: "task.failed",
          entityId,
          parentId: null,
          actor: deps.criticModel,
          ts: deps.now.toISOString(),
          provenance,
          payload: { reason: "critic verdict failed schema", variantId: entityId },
        }));
        continue;
      }
      const scores = decoded.right.scores;
      const ruleScore = (scores.brand + scores.novelty + scores.a11y + scores.motion) / 4;
      yield* store.append(scored(entityId, deps, provenance, ruleScore, novelty, false));
      if (!best || ruleScore > best.score) best = { id: entityId, score: ruleScore };
    }

    if (best && best.score >= deps.budget.scoreThreshold) {
      const incumbentRaw = yield* Effect.promise(async () =>
        deps.critique(incumbent, [...tasteRules, ...deps.rulebook.tasteLines]),
      );
      const incumbentDecoded = decodeCriticVerdict(incumbentRaw);
      const incumbentScore = Either.isRight(incumbentDecoded)
        ? (incumbentDecoded.right.scores.brand
          + incumbentDecoded.right.scores.novelty
          + incumbentDecoded.right.scores.a11y
          + incumbentDecoded.right.scores.motion) / 4
        : 0;
      if (best.score > incumbentScore + deps.budget.plateauEpsilon) {
        yield* store.append(promotedEvent(best.id, slot, deps, provenance));
      }
    }

    yield* store.append(stopped("round-complete", slot, deps.now, deps.actor, provenance));
    return { status: "ran" as const, reason: "round-complete", slot, variantIds: ids };
  });

function scored(
  entityId: string,
  deps: CycleDeps,
  provenance: Record<string, unknown>,
  ruleScore: number | null,
  novelty: number,
  nearCopy: boolean,
): StoredEvent {
  return makeEvent({
    kind: "variant.scored",
    entityId,
    parentId: null,
    actor: deps.criticModel,
    ts: deps.now.toISOString(),
    provenance,
    payload: { ruleScore, novelty, nearCopy },
  });
}

function promotedEvent(
  entityId: string,
  slot: Recipe["slot"],
  deps: CycleDeps,
  provenance: Record<string, unknown>,
): StoredEvent {
  return makeEvent({
    kind: "variant.promoted",
    entityId,
    parentId: null,
    actor: deps.actor,
    ts: deps.now.toISOString(),
    provenance,
    payload: { slot },
  });
}

function chooseSlot(requested: Recipe["slot"] | "auto", state: ReturnType<typeof project>): Recipe["slot"] {
  if (requested !== "auto") return requested;
  const order: Recipe["slot"][] = ["hero", "beat-collect", "beat-analyze", "beat-trade", "beat-watch", "closer"];
  return order.find((slot) => !state.trunkIds[slot]) ?? "hero";
}

function stopReason(
  state: ReturnType<typeof project>,
  slot: Recipe["slot"],
  budget: Budget,
): string | null {
  if (state.variants.some((variant) => variant.slot === slot && variant.pick?.vote === "yes" && variant.promoted)) {
    return "human-pick";
  }
  if (roundsFor(state, slot) >= budget.maxRoundsPerSlot) return "round-cap";
  const promoted = state.variants.find((variant) => variant.slot === slot && variant.promoted);
  if (promoted && (promoted.ruleScore ?? 0) >= budget.scoreThreshold) return "score-threshold";
  const failed = state.variants.filter((variant) => variant.slot === slot && !variant.hardPass);
  if (failed.length >= budget.maxGateFailures && state.variants.filter((variant) => variant.slot === slot).slice(-budget.maxGateFailures).every((variant) => !variant.hardPass)) {
    return "gate-streak";
  }
  const byGen = new Map<number, number>();
  for (const variant of state.variants.filter((item) => item.slot === slot && item.ruleScore !== null)) {
    byGen.set(variant.generation, Math.max(byGen.get(variant.generation) ?? 0, variant.ruleScore ?? 0));
  }
  const gens = [...byGen.keys()].sort((a, b) => a - b);
  if (gens.length >= budget.plateauRounds) {
    const last = gens.slice(-budget.plateauRounds);
    const scores = last.map((gen) => byGen.get(gen) ?? 0);
    const improved = (scores[scores.length - 1] ?? 0) - (scores[0] ?? 0);
    if (improved < budget.plateauEpsilon) return "plateau";
  }
  const lastGen = Math.max(0, ...state.variants.filter((variant) => variant.slot === slot).map((variant) => variant.generation));
  const lastRound = state.variants.filter((variant) => variant.slot === slot && variant.generation === lastGen);
  if (lastRound.length > 0 && lastRound.every((variant) => variant.nearCopy)) return "novelty-floor";
  return null;
}
