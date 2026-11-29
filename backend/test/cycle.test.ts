import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { Effect } from "effect";
import {
  checkRecipe,
  decodeXPost,
  defaultRecipes,
  loadRulebook,
  project,
  treeNodes,
  unmappedMachineLines,
} from "@withavi/shared";
import { parseBudget } from "../src/budget";
import { critique, flatVerdict } from "../src/critic";
import { runCycle } from "../src/cycle";
import { mockRecipes } from "../src/generate";
import { recordPick } from "../src/picks";
import { EventStore, fileLayer, memoryLayer, toClickHouseRow, CLICKHOUSE_EVENTS_DDL } from "../src/store";
import { relatedIds } from "../src/vault";
import { tasteRules } from "../src/taste";

const rules = await readFile(new URL("../../docs/DESIGN_RULES.md", import.meta.url), "utf8");
const rulebook = loadRulebook(rules);
const budget = parseBudget(await readFile(new URL("../../loop/budget.yml", import.meta.url), "utf8"));

const baseDeps = {
  budget,
  rulebook,
  program: { slot: "hero" as const, divergence: "Change the layout. Keep Avi in first person." },
  now: new Date("2026-11-29T12:00:00.000Z"),
  actor: "test",
  killSwitch: false,
  generatorModel: "mock-generator",
  criticModel: "mock-critic",
  generate: mockRecipes,
  critique,
};

test("machine checklist lines are all claimed", () => {
  assert.deepEqual(unmappedMachineLines(rulebook.machineLines), []);
  assert.ok(rulebook.machineLines.length >= 15);
  assert.ok(rulebook.bannedPhrases.includes("supercharge"));
});

test("default recipes pass the hard checks", () => {
  for (const recipe of Object.values(defaultRecipes)) {
    assert.deepEqual(checkRecipe(recipe, rulebook), [], recipe.slot);
  }
});

test("x post payload rejects raw text", () => {
  const bad = decodeXPost({ postId: "1", scores: { rank: 0.2 }, text: "hello from X" });
  assert.equal(bad._tag, "Left");
  const good = decodeXPost({ postId: "1", scores: { rank: 0.2 } });
  assert.equal(good._tag, "Right");
});

test("a cycle archives variants, scores, and a tree node", async () => {
  const layer = memoryLayer();
  const report = await Effect.runPromise(runCycle(baseDeps).pipe(Effect.provide(layer)));
  assert.equal(report.status, "ran");
  assert.equal(report.variantIds.length, 3);
  const events = await Effect.runPromise(
    Effect.gen(function* () {
      const store = yield* EventStore;
      return yield* store.list;
    }).pipe(Effect.provide(layer)),
  );
  // memory layer is not shared across provides. Re-run inside one scope.
  const scoped = await Effect.runPromise(Effect.gen(function* () {
    const first = yield* runCycle(baseDeps);
    const store = yield* EventStore;
    const stored = yield* store.list;
    const again = yield* store.append(stored[0]!);
    return { first, stored, again };
  }).pipe(Effect.provide(memoryLayer())));
  assert.equal(scoped.first.variantIds.length, 3);
  assert.ok(scoped.stored.some((event) => event.kind === "variant.scored"));
  assert.equal(scoped.again.inserted, false);
  const tree = treeNodes(project(scoped.stored), defaultRecipes);
  assert.ok(tree.some((node) => node.slot === "hero" && node.generation > 0));
  void report;
  void events;
});

test("the critic does not grade a hard failure", async () => {
  let calls = 0;
  const report = await Effect.runPromise(runCycle({
    ...baseDeps,
    generate: () => [{ ...defaultRecipes.hero, headline: "Supercharge the desk." }],
    critique: () => {
      calls += 1;
      return flatVerdict("x", 10);
    },
  }).pipe(Effect.provide(memoryLayer())));
  assert.equal(calls, 0);
  assert.equal(report.status, "ran");
});

test("the same model cannot grade itself", async () => {
  const exit = await Effect.runPromiseExit(runCycle({
    ...baseDeps,
    generatorModel: "same",
    criticModel: "same",
  }).pipe(Effect.provide(memoryLayer())));
  assert.equal(exit._tag, "Failure");
});

test("a near copy is not promoted", async () => {
  let calls = 0;
  const result = await Effect.runPromise(Effect.gen(function* () {
    const report = yield* runCycle({
      ...baseDeps,
      generate: () => [defaultRecipes.hero, defaultRecipes.hero, defaultRecipes.hero],
      critique: () => {
        calls += 1;
        return { score: 10, notes: [] };
      },
    });
    const store = yield* EventStore;
    const events = yield* store.list;
    return { report, events };
  }).pipe(Effect.provide(memoryLayer())));
  assert.equal(calls, 0);
  assert.equal(project(result.events).trunkIds.hero, undefined);
});

test("a clearly better variant can enter the trunk", async () => {
  const result = await Effect.runPromise(Effect.gen(function* () {
    yield* runCycle({
      ...baseDeps,
      generate: () => [{
        ...defaultRecipes.hero,
        headline: "I keep a quiet win.",
        body: "I still read the posts. I still rank them. I still act on Phantom.",
        layout: "avi-right",
      }],
      critique: (recipe) => flatVerdict("x", recipe.headline.includes("quiet win") ? 10 : 2),
    });
    const store = yield* EventStore;
    return project(yield* store.list);
  }).pipe(Effect.provide(memoryLayer())));
  assert.ok(result.trunkIds.hero);
});

test("kill switch writes a stop and no variants", async () => {
  const result = await Effect.runPromise(Effect.gen(function* () {
    const report = yield* runCycle({ ...baseDeps, killSwitch: true });
    const store = yield* EventStore;
    return { report, events: yield* store.list };
  }).pipe(Effect.provide(memoryLayer())));
  assert.equal(result.report.reason, "kill-switch");
  assert.equal(result.events.some((event) => event.kind === "variant.generated"), false);
});

test("flat scores plateau before the round cap", async () => {
  let round = 0;
  const layouts = ["avi-left", "avi-right", "stack"] as const;
  const result = await Effect.runPromise(Effect.gen(function* () {
    const flat = {
      ...baseDeps,
      program: { slot: "beat-collect" as const, divergence: "collect" },
      generate: () => {
        round += 1;
        const lines = [
          ["I file the morning notes on a quiet shelf.", "The weighing happens after the tape is already in hand."],
          ["Ships leave when the rank is plain.", "I wait out the noisy hours and write the rest down."],
          ["A chair by the window holds the record.", "Prices sit next to the words until both are dull."],
        ] as const;
        const line = lines[(round - 1) % lines.length]!;
        return layouts.map((layout, index) => ({
          ...defaultRecipes["beat-collect"],
          layout,
          field: (["teal-tint", "lens", "paper-sunken"] as const)[index]!,
          headline: line[0],
          body: `${line[1]} Round ${round}, card ${index}.`,
        }));
      },
      critique: () => flatVerdict("beat-collect", 7),
    };
    const first = yield* runCycle(flat);
    const second = yield* runCycle(flat);
    const third = yield* runCycle(flat);
    return { first, second, third };
  }).pipe(Effect.provide(memoryLayer())));
  assert.equal(result.first.status, "ran");
  assert.equal(result.second.status, "ran");
  assert.equal(result.third.reason, "plateau");
});

test("a pick needs one line", async () => {
  const exit = await Effect.runPromiseExit(recordPick({
    variantId: "x",
    vote: "yes",
    reason: "  ",
    actor: "avinash",
    now: new Date(),
  }).pipe(Effect.provide(memoryLayer())));
  assert.equal(exit._tag, "Failure");
});

test("file store appends once", async () => {
  const dir = await mkdtemp(join(tmpdir(), "withavi-"));
  const event = (await Effect.runPromise(Effect.gen(function* () {
    yield* runCycle(baseDeps);
    const store = yield* EventStore;
    return (yield* store.list)[0]!;
  }).pipe(Effect.provide(memoryLayer()))));
  const layer = fileLayer(dir);
  const twice = await Effect.runPromise(Effect.gen(function* () {
    const store = yield* EventStore;
    const first = yield* store.append(event);
    const second = yield* store.append(event);
    return { first, second, count: (yield* store.list).length };
  }).pipe(Effect.provide(layer)));
  assert.equal(twice.first.inserted, true);
  assert.equal(twice.second.inserted, false);
  assert.equal(twice.count, 1);
});

test("clickhouse row keeps the payload as text", () => {
  assert.match(CLICKHOUSE_EVENTS_DDL, /ORDER BY \(kind, ts, id\)/);
  const row = toClickHouseRow({
    id: "abc",
    ts: "2026-11-29T00:00:00.000Z",
    kind: "x_post.ingested",
    entityId: "1",
    parentId: null,
    actor: "test",
    schemaVersion: 1,
    contentHash: "abc",
    provenance: {},
    payload: { postId: "1", scores: { rank: 1 } },
  });
  assert.equal(typeof row.payload, "string");
  assert.equal(JSON.parse(row.payload).text, undefined);
});

test("the critic scores the taste rules", () => {
  const calm = critique(defaultRecipes.hero, tasteRules);
  const loud = critique({
    ...defaultRecipes.hero,
    headline: "Get started with a purple neon memphis chart.",
    control: null,
  }, tasteRules);
  assert.ok(calm.rule_hits.includes("trio"));
  assert.ok(loud.rule_hits.includes("cta"));
  assert.ok(loud.rule_hits.includes("off-palette"));
  assert.ok(loud.scores.brand < calm.scores.brand);
  assert.ok(tasteRules.some((rule) => rule.includes("Corporate Memphis")));
});

test("a critic reply that fails the schema is task.failed", async () => {
  const events = await Effect.runPromise(Effect.gen(function* () {
    yield* runCycle({
      ...baseDeps,
      generate: () => [{
        ...defaultRecipes.hero,
        layout: "stack",
        headline: "I file the loud posts on a quiet shelf.",
        body: "Prices sit next to the words until both are dull enough to rank.",
      }],
      critique: () => ({ score: 9, notes: ["not a verdict"] }),
    });
    const store = yield* EventStore;
    return yield* store.list;
  }).pipe(Effect.provide(memoryLayer())));
  assert.ok(events.some((event) => event.kind === "task.failed"));
  assert.equal(project(events).trunkIds.hero, undefined);
});

test("related links stay at five or fewer", () => {
  const notes = ["collect", "analyze", "trade", "watch", "avi", "phantom"].map((id) => ({
    id,
    text: `${id} avi reads posts market phantom granite rank record`,
  }));
  const links = relatedIds(notes, 0);
  for (const related of links.values()) assert.ok(related.length <= 5);
  assert.ok((links.get("collect") ?? []).length > 0);
});
