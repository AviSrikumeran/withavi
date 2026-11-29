# WithAvi

Public showcase of Avi, and a supervised generator-critic loop. Read this, then the file it points at. Do not paste the rulebook into a prompt.

## Map

- `PRINCIPLES.md` wins on process. `docs/DESIGN_RULES.md` wins on visual design. The critic reads the rulebook.
- `docs/DESIGN.md` is the Google DESIGN.md token file. Tokens: `shared/tokens.css`, `shared/tokens.json`.
- `docs/README.md` indexes the docs. `docs/research/README.md` indexes the research.
- `frontend/` is the Next.js site (static export, GitHub Pages). `backend/` is the Effect runner. `shared/` is the one schema.
- `loop/program.md` is the only steering file. `loop/budget.yml` is the referee. A generator must not edit either.
- `backlog/tasks/` is the board. `docs/LOG.md` is the one-line history. `vault/` is the Obsidian vault.

## Commands

`pnpm install`, `pnpm test`, `pnpm typecheck`, `pnpm dev`, `pnpm cycle`, `pnpm --filter @withavi/web build`.

`pnpm cycle` is one round. It uses mock models unless you pass `--live` while watching. There is no cron and no overnight loop. `loop/STOP` halts a round.

## Coordination

One task file, one branch, one PR. Status is `open`, `in-progress`, or `done`. Claim by setting `status: in-progress` and `assignee` to your agent name, then commit that change before other edits. Pull first.

When you stop, fill the task Handoff: Done, Not done, Files, How verified, Gotchas, Next. Append one line to `docs/LOG.md`:

`## [YYYY-MM-DD] agent | TASK-ID | summary`

Decisions, including rejected options, go in `backlog/decisions/`. Only Avi merges to `main`.

## Loop

The generator composes a recipe from shared primitives. It does not emit free-form CSS. Hard checks run before the soft critic. The critic model must differ from the generator. Near-copies lose. Stop on budget, a 3 to 5 round cap, plateau, a gate-failure streak, the novelty floor, a human yes, or `loop/STOP`. A human answer is yes or no plus one line. Writes need `LAB_SECRET`. Promotion is an event, not a silent commit.

## Language

TypeScript and Effect for the pipeline. Typed errors, one schema. Python only at a future ML edge (Granite, a LoRA). Do not add Scala. Effect's `eventlog` module is unstable, so the archive is our own append-only log behind `EventStore`.

## Data

Events are immutable and idempotent on a content hash. Raw X post text is rejected. A committed file may store a post id and scores. Full text stays in the database if it is stored at all. X content is for retrieval and scoring only. It is never exported into a training set (`allowsTrainingExport` in `shared`). Supabase is the configured store. The file log is for local runs and tests. See `docs/clickhouse.md` before adding ClickHouse. The fuller pipeline (R2, filters, `/ops`) is described in `docs/research/data-pipeline.md` and is not built yet.

## Voice

Avi speaks in the first person. Hero line: "I read X so you don't have to." Bricolage Grotesque for text, Azeret Mono for data. No signup, download, or product call to action.

Env names live in `.env.example`. Never commit secrets.

## Docs and output style
1. All docs and reports: ADHD style (github.com/ayghri/i-have-adhd). Lead with the action. Number steps. Max 5 items per list. No preamble, recap or closers.
2. Every doc starts with frontmatter: title, date (YYYY-MM-DD), summary (≤2 sentences).
3. Token budgets: root AGENTS.md ≤100 lines; folder AGENTS.md ≤40 lines; task file ≤400 tokens; handoff ≤150; PR body ≤300; research doc ≤4,000 with "Do this first" ≤150; chat report ≤120 words.
4. Concrete over vague: numbers, paths, commands, minutes. Mark guesses as ESTIMATE.
5. Cite sources as markdown links. Unverified claims are labelled UNVERIFIED.
6. Machine outputs (critic verdicts, plans, scores) are strict JSON matching a schema in packages/schema. No prose around them.
7. Schemas live in Effect Schema; generate JSON Schema from them; decode every model reply. A decode failure is task.failed, never a silent retry.
8. Agent tool work is a typed task DAG: {id, tool, args, deps, key}. key = sha256(tool+args+model+rulebook_version). Reuse any task.done with the same key.
9. Logs: one JSON event per line, using the events envelope (id ulid, ts, kind, entity_id, parent_id, actor, schema_version, content_hash, provenance, payload).
10. Human log: one line per task transition in docs/LOG.md: "## [YYYY-MM-DD] agent | task-id | ≤80-char summary".
11. Prompts: stable text first (rules, tokens, schema), changing input last, so the prompt cache hits.
12. Shell output goes through rtk. Never paste full logs; paste the first failing line plus the path.
13. Write the least code that works (Ponytail ladder). Never trim validation, errors or a11y.
14. CI docs-lint enforces budgets 1–3 and links 5. Over budget = fail.

