# WithAvi

Public showcase of Avi, and a supervised generator-critic loop. Read this, then the file it points at. Do not paste the rulebook into a prompt.

## Map

- `PRINCIPLES.md` wins on process. `docs/DESIGN_RULES.md` wins on visual design. The critic reads the rulebook.
- `docs/DESIGN.md` is the Google DESIGN.md token file. Tokens: `shared/tokens.css`, `shared/tokens.json`.
- `docs/README.md` indexes the docs. `docs/research/README.md` indexes the research.
- `frontend/` is the Next.js site (Vercel root: `frontend`). `backend/` is the Effect runner. `shared/` is the one schema.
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
