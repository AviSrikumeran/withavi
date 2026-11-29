import { readFile, writeFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { auditShell, loadRulebook, project, treeNodes, defaultRecipes } from "@withavi/shared";
import { parseBudget, parseProgram } from "./budget";
import { CRITIC_MODEL } from "./critic";
import { critique } from "./critic";
import { runCycle } from "./cycle";
import { GENERATOR_MODEL } from "./generate";
import { mockRecipes } from "./generate";
import { liveCritique, liveRecipes } from "./llm";
import { fileLayer, EventStore } from "./store";
import { relatedIds, withRelated } from "./vault";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

const read = (path: string) => readFile(join(root, path), "utf8");

const cycle = async () => {
  const [rules, budgetText, programText, css, tokensCss] = await Promise.all([
    read("docs/DESIGN_RULES.md"),
    read("loop/budget.yml"),
    read("loop/program.md"),
    read("frontend/app/globals.css"),
    read("shared/tokens.css"),
  ]);
  const shell = auditShell(`${tokensCss}\n${css}`);
  if (shell.length > 0) {
    console.error(shell.map((failure) => failure.detail).join("\n"));
    process.exitCode = 1;
    return;
  }
  const live = Boolean(process.env.AI_GATEWAY_API_KEY);
  const generatorModel = live ? process.env.GENERATOR_MODEL : GENERATOR_MODEL;
  const criticModel = live ? process.env.CRITIC_MODEL : CRITIC_MODEL;
  if (!generatorModel || !criticModel) {
    throw new Error("Set GENERATOR_MODEL and CRITIC_MODEL to two different gateway model ids.");
  }
  if (generatorModel === criticModel) {
    throw new Error("Critic model must differ from the generator.");
  }
  if (live && !process.argv.includes("--live")) {
    console.log("AI_GATEWAY_API_KEY is set. Add --live to call the gateway. This run uses the mock.");
  }
  const useLive = live && process.argv.includes("--live");
  const directory = process.env.ARCHIVE_DIR ?? join(root, "data", "archive");
  let killSwitch = false;
  try {
    await readFile(join(root, "loop", "STOP"));
    killSwitch = true;
  } catch {
    killSwitch = false;
  }
  const report = await Effect.runPromise(
    runCycle({
      budget: parseBudget(budgetText),
      rulebook: loadRulebook(rules),
      program: parseProgram(programText),
      now: new Date(),
      actor: "avi-worker",
      killSwitch,
      generatorModel,
      criticModel,
      generate: useLive ? liveRecipes : mockRecipes,
      critique: useLive ? liveCritique : critique,
    }).pipe(Effect.provide(fileLayer(directory))),
  );
  const events = await Effect.runPromise(
    Effect.gen(function* () {
      const store = yield* EventStore;
      return yield* store.list;
    }).pipe(Effect.provide(fileLayer(directory))),
  );
  const state = project(events);
  const snapshot = {
    generatedAt: new Date().toISOString(),
    report,
    events,
    tree: treeNodes(state, defaultRecipes),
  };
  await writeFile(join(root, "frontend", "content", "snapshot.json"), `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log(JSON.stringify({ report, variants: state.variants.length, tree: snapshot.tree.length }));
};

const relate = async () => {
  const dir = join(root, "vault", "wiki");
  const names = (await readdir(dir)).filter((name) => name.endsWith(".md"));
  const notes = await Promise.all(names.map(async (name) => ({
    id: name.replace(/\.md$/, ""),
    text: await readFile(join(dir, name), "utf8"),
  })));
  const links = relatedIds(notes);
  for (const note of notes) {
    const next = withRelated(note.text, links.get(note.id) ?? []);
    await writeFile(join(dir, `${note.id}.md`), next);
  }
  console.log(`related links updated for ${notes.length} notes`);
};

const command = process.argv[2];
if (command === "cycle") {
  await cycle();
} else if (command === "relate") {
  await relate();
} else {
  console.error("Usage: tsx src/cli.ts cycle|relate");
  process.exitCode = 1;
}
