import type { Recipe, StoredEvent } from "./schema";
import type { SlotId } from "./registry";
import { generatableSlots } from "./registry";

export type VariantView = {
  readonly id: string;
  readonly slot: Recipe["slot"];
  readonly generation: number;
  readonly parentId: string | null;
  readonly recipe: Recipe;
  readonly hardPass: boolean;
  readonly failures: readonly string[];
  readonly ruleScore: number | null;
  readonly novelty: number | null;
  readonly nearCopy: boolean;
  readonly pick: { readonly vote: "yes" | "no"; readonly reason: string } | null;
  readonly promoted: boolean;
};

export type ArchiveState = {
  readonly variants: readonly VariantView[];
  readonly trunkIds: Readonly<Partial<Record<Recipe["slot"], string>>>;
  readonly posts: readonly { readonly postId: string; readonly scores: Readonly<Record<string, number>> }[];
};

type Mutable = {
  slot: Recipe["slot"];
  generation: number;
  parentId: string | null;
  recipe: Recipe;
  hardPass: boolean;
  failures: string[];
  ruleScore: number | null;
  novelty: number | null;
  nearCopy: boolean;
  pick: { vote: "yes" | "no"; reason: string } | null;
  promoted: boolean;
};

export function project(events: readonly StoredEvent[]): ArchiveState {
  const variants = new Map<string, Mutable>();
  const trunkIds: Partial<Record<Recipe["slot"], string>> = {};
  const posts: { postId: string; scores: Record<string, number> }[] = [];

  for (const event of events) {
    const payload = event.payload as Record<string, unknown> | null;
    if (event.kind === "variant.generated" && payload && event.entityId) {
      variants.set(event.entityId, {
        slot: payload.slot as Recipe["slot"],
        generation: Number(payload.generation),
        parentId: event.parentId,
        recipe: payload.recipe as Recipe,
        hardPass: false,
        failures: [],
        ruleScore: null,
        novelty: null,
        nearCopy: false,
        pick: null,
        promoted: false,
      });
    }
    const current = event.entityId ? variants.get(event.entityId) : undefined;
    if (event.kind === "variant.gated" && current && payload) {
      current.hardPass = Boolean(payload.pass);
      current.failures = Array.isArray(payload.failures) ? payload.failures.map(String) : [];
    }
    if (event.kind === "variant.scored" && current && payload) {
      current.ruleScore = typeof payload.ruleScore === "number" ? payload.ruleScore : null;
      current.novelty = typeof payload.novelty === "number" ? payload.novelty : null;
      current.nearCopy = Boolean(payload.nearCopy);
    }
    if (event.kind === "variant.picked" && current && payload) {
      const vote = payload.vote === "no" ? "no" : "yes";
      current.pick = { vote, reason: String(payload.reason ?? "") };
    }
    if (event.kind === "variant.promoted" && current && payload) {
      current.promoted = true;
      trunkIds[current.slot] = event.entityId ?? undefined;
    }
    if (event.kind === "x_post.ingested" && payload && typeof payload.postId === "string") {
      posts.push({
        postId: payload.postId,
        scores: (payload.scores ?? {}) as Record<string, number>,
      });
    }
  }

  return {
    variants: [...variants.entries()].map(([id, variant]) => ({ id, ...variant })),
    trunkIds,
    posts,
  };
}

export type TreeNode = {
  readonly id: string;
  readonly slot: string;
  readonly generation: number;
  readonly parentId: string | null;
  readonly promoted: boolean;
  readonly ruleScore: number | null;
  readonly novelty: number | null;
  readonly field: string;
  readonly headline: string;
  readonly x: number;
  readonly y: number;
};

/** Trunk down the middle. Challengers branch right, left, up, down. */
export function treeNodes(
  state: ArchiveState,
  defaults: Readonly<Record<Recipe["slot"], Recipe>>,
): TreeNode[] {
  const nodes: TreeNode[] = [];
  generatableSlots.forEach((slot, index) => {
    const trunkId = state.trunkIds[slot] ?? `trunk:${slot}`;
    const promoted = state.variants.find((variant) => variant.id === trunkId);
    const recipe = promoted?.recipe ?? defaults[slot];
    nodes.push({
      id: trunkId,
      slot,
      generation: promoted?.generation ?? 0,
      parentId: null,
      promoted: true,
      ruleScore: promoted?.ruleScore ?? null,
      novelty: promoted?.novelty ?? null,
      field: recipe.field,
      headline: recipe.headline,
      x: 0,
      y: index * 168,
    });
    const branches = state.variants.filter((variant) => variant.slot === slot && variant.id !== trunkId);
    branches.forEach((variant, branch) => {
      const angle = (branch % 4) * (Math.PI / 2);
      nodes.push({
        id: variant.id,
        slot,
        generation: variant.generation,
        parentId: trunkId,
        promoted: false,
        ruleScore: variant.ruleScore,
        novelty: variant.novelty,
        field: variant.recipe.field,
        headline: variant.recipe.headline,
        x: Math.cos(angle) * 210,
        y: index * 168 + Math.sin(angle) * 72,
      });
    });
  });
  return nodes;
}

export function roundsFor(state: ArchiveState, slot: SlotId): number {
  const generations = new Set(
    state.variants.filter((variant) => variant.slot === slot).map((variant) => variant.generation),
  );
  return generations.size;
}
