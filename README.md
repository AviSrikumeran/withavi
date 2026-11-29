# WithAvi

A public showcase of Avi, plus a supervised loop that proposes, checks, and archives variants of the page. Visitors watch. They do not sign up.

Avi speaks in the first person. The hero line is "I read X so you don't have to."

## Layout

| Path | What it is |
| --- | --- |
| `frontend/` | Next.js static site. GitHub Pages publishes `frontend/out`. It reads results. It does not run the loop. |
| `backend/` | Effect pipeline: generate, hard checks, critic, archive, vault links. |
| `shared/` | The one schema, tokens, and hard checks. |
| `docs/DESIGN_RULES.md` | Visual source of truth. The critic reads it. |
| `docs/DESIGN.md` | Google DESIGN.md tokens. |
| `PRINCIPLES.md` | How agents work. Process beats a prompt. |
| `loop/program.md` | The only steering file for a round. |
| `loop/budget.yml` | Referee. The generator does not edit it. |
| `backlog/` | One task file per unit of work. |
| `vault/` | Obsidian notes. No raw post text. |
| `supabase/migrations/` | Append-only `events` and pgvector. |

## Commands

```bash
pnpm install
pnpm test
pnpm typecheck
pnpm dev
pnpm cycle
pnpm --filter @withavi/web build
```

`pnpm cycle` runs one supervised round with the mock models when no gateway key is in use. Pass `--live` only when you are watching, and only with `GENERATOR_MODEL` and `CRITIC_MODEL` set to two different ids. There is no overnight schedule.

## Pages

GitHub Pages publishes the static export. Avi's steps are in [docs/pages.md](docs/pages.md). Do not add a Cron Job. The loop is not part of the site.

## Environment

Copy `.env.example`. Never commit real values.

| Name | Who reads it |
| --- | --- |
| `AI_GATEWAY_API_KEY` | Runner, only with `--live` |
| `GENERATOR_MODEL` | Runner. Must differ from the critic |
| `CRITIC_MODEL` | Runner. A different model |
| `SUPABASE_URL` | Runner and server reads |
| `SUPABASE_PUBLISHABLE_KEY` | Server reads of `events` |
| `SUPABASE_SERVICE_ROLE_KEY` | Runner and lab writes. Never `NEXT_PUBLIC_` |
| `LAB_SECRET` | Lab yes/no writes |
| `ARCHIVE_DIR` | Local file log. Defaults to `data/archive` |

The published site is the snapshot baked at build time from `frontend/content/snapshot.json`. Lab writes are not on the static site. They need the backend runner, `LAB_SECRET`, and the archive.

## Archive

Events are append-only and idempotent on a content hash. A repeat of the same round does not double-count. Raw X text is rejected by the schema and by a Postgres check. Store a post id and scores. Full text, if you keep it at all, stays in the database and out of git.

ClickHouse is documented in `docs/clickhouse.md` and not connected.

## Coordination

See `AGENTS.md`. Only Avi merges to `main`.
