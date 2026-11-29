---
title: Architecture: repo, agents, data, loop, knowledge
date: 2026-11-28
summary: Research for the monorepo, agent map, Backlog.md coordination, Supabase events with a later ClickHouse copy, the autoresearch-style harness, and the Obsidian vault. Applied layout uses frontend/ and backend/, not apps/web.
status: reference
---

# WithAvi architecture: repo, agents, data, loop, knowledge graph

**Date:** Saturday 28 Nov 2026 (America/Chicago)
**For:** Avinash "Avi" Sri-kumeran, solo student, repo `AviSrikumeran/withavi`
**Scope:** seven asks from Avi's last message (monorepo split, agent-traversable repo, agents talking through the repo, ClickHouse, DDIA, the self-improvement harness, Obsidian/graph).

## How this was researched

- **X first.** The public `x` search namespace (`search_posts_all`). I judged engagement from `public_metrics` (likes, bookmarks, impressions), not from the query. Numbers below are as read on 28 Nov 2026.
- **Then web/GitHub to verify.** Official docs, repos (stars/license/last push read from the GitHub API), and vendor blog posts.
- **Honest read of X:** it is very good for *patterns people are copying* (Karpathy's autoresearch and LLM-wiki posts, Beads, Backlog.md) and weak for *specific technical claims*. Many high-engagement "10 repos that change everything" posts are hype listicles; I used them only as popularity signal, never as proof. AGENTS.md, monorepo, and ClickHouse-vs-Postgres posts on X are mostly low-engagement (single or double digit likes); I verified every claim against official docs instead.
- Every URL below was either returned by the X tool or fetched/confirmed on the web. Where I could not confirm something, it is marked **unverified**.
- Context files read: [generative-system.md](generative-system.md), [phantom-teardown.md](phantom-teardown.md), [DESIGN_RULES.md](../DESIGN_RULES.md).

## Two facts to know before reading further

1. **The repo is public** (GitHub API: `private: false`). `main` currently has only `README.md`, `LICENSE`, `.gitignore`; the cloud agent's v1 has no branch or PR yet. Anything committed is world-readable. That matters for trading logic and for raw X post text (see Open questions).
2. **ClickHouse Cloud has no permanent free tier.** It is a $300 / 30-day trial, then pay-as-you-go. Open-source ClickHouse is free but you run it yourself.

---

## Part 1. Findings per ask

### 1. Monorepo, frontend/backend split (Turborepo + pnpm)

**What I found**
- The standard pattern is pnpm workspaces plus Turborepo. Each deployable app gets its own Vercel project with **Root Directory** set to the app folder (`apps/web`), install at the repo root, and `turbo build --filter=web`; Vercel can infer the filter from the root directory. Source: [Deploying Turborepo to Vercel](https://vercel.com/docs/monorepos/turborepo), [Using Monorepos](https://vercel.com/docs/monorepos), [Turborepo on Vercel](https://turborepo.dev/docs/guides/ci-vendors/vercel).
- `vercel/turborepo` is MIT, 31.4k stars, pushed 28 Nov 2026; its GitHub description is now "The build system for coding agents."
- Vercel launched **Vercel CI** that skips tasks with Turborepo: "2-6x faster CI in our internal repositories" ([@vercel](https://x.com/vercel/status/2115526935636021696), 1,408 likes).
- **Hard limits that decide where the backend runs** (Vercel docs): on Hobby, Cron runs once per day with hour-level precision; a Function runs at most 300 s; Workflow can run indefinitely but each *step* is capped at the function duration ([Cron usage](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing), [Limits](https://vercel.com/docs/limits), [Workflow limits](https://vercel.com/docs/workflows/pricing)). So a loop that generates, renders, scores and records many variants **cannot live inside Vercel functions on Hobby.** Vercel hosts the site and previews; a separate runner does the loop.
- X coverage is thin here: only hackathon-style "Next.js + tRPC + Turborepo" project posts, none worth citing. The official docs are the source.

**Judgement for a solo dev:** two deployables at most (web on Vercel, worker elsewhere), shared packages for schema/tokens/rulebook. Do not add a third app, a docs site, or Storybook yet.

### 2. Making the repo traversable by Claude, Codex, Cursor

**What I found (verified against docs)**
- **AGENTS.md** is the cross-tool standard: plain Markdown, no required fields, nearest file wins, user chat prompt overrides all; "used by over 60k open-source projects"; now stewarded by the Agentic AI Foundation under the Linux Foundation. Supports nested files per package (OpenAI's main repo has 88). Source: [agents.md](https://agents.md), [agentsmd/agents.md](https://github.com/agentsmd/agents.md) (MIT, 25.7k stars).
- **Claude Code:** reads `CLAUDE.md` from the working directory and every parent. It reads `AGENTS.md` directly **only if no `CLAUDE.md` exists** (needs v2.1.277+). With both present it reads CLAUDE.md only, unless you set Project instructions to `claude-md-and-agents-md`. The robust pattern that works on every version: a `CLAUDE.md` containing `@AGENTS.md` plus any Claude-only lines. Files under `.agents/` are **not read** by Claude. Source: [How Claude remembers your project](https://code.claude.com/docs/en/memory).
- **Codex:** one file per directory from project root down to cwd, checking `AGENTS.override.md` first, then `AGENTS.md`; files concatenated root to cwd so deeper ones win. An empty `AGENTS.override.md` hides the sibling `AGENTS.md`. Source: [Custom instructions with AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md.md), [openai/codex issue 54755](https://github.com/openai/codex/issues/54755).
- **Cursor:** supports `AGENTS.md` at root and in subfolders (nearer wins) plus `.cursor/rules/*.mdc` with `globs` for file-specific rules. Source: [Cursor Rules](https://cursor.com/docs/rules).
- **The strongest design guidance comes from OpenAI's own team:** "give Codex a map, not a 1,000-page instruction manual." Their one-big-AGENTS.md attempt failed (crowds out context, rots, can't be checked mechanically). They use a ~100-line AGENTS.md as a table of contents pointing into a structured `docs/` folder (`ARCHITECTURE.md`, `design-docs/`, `exec-plans/`, `product-specs/`, `references/`, `QUALITY_SCORE.md`), with CI linting for freshness and cross-links and a "doc-gardening" agent that opens fix PRs. Source: [Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering/) (11 Feb 2026).
- **llms.txt:** useful for the *public website's* docs, **not** for traversing your own repo. Logged tests show Claude Code requests it when explicitly told to use machine-readable resources and not on plain "fetch this page" prompts; Cursor far less ([Northline study](https://northlineresearch.org/blog/ai-agents-markdown-llms-txt-fetch-study), [18-run test](https://spiritroom.app/blog/llms-txt-agents-md-what-agents-use/)). Spec/repo: [AnswerDotAI/llms-txt](https://github.com/AnswerDotAI/llms-txt) (Apache-2.0, 2.7k stars). Cheap to add later; low priority.
- **What X says (low engagement but consistent with the docs):** [@MichaelLocus](https://x.com/MichaelLocus/status/2113983211093033170) (3 likes): put rules in AGENTS.md once; Codex/Cursor/Copilot read it natively; Claude needs one `@AGENTS.md` line. [@LingLiAI](https://x.com/LingLiAI/status/2102105363763847651) (2 likes): Claude Code now reads AGENTS.md when there's no CLAUDE.md (matches the docs). Tools that sync configs across agents exist ([@capadotsh](https://x.com/capadotsh/status/2111745113760383236), [@alperebicoglu](https://x.com/alperebicoglu/status/2079195695831978454)), but with a single AGENTS.md source of truth you do not need them.

### 3. Agents communicating through the repository

**Options compared**

| Option | What it is | Facts | Fit for Avi |
| --- | --- | --- | --- |
| **Backlog.md** | One Markdown file per task in `backlog/`, CLI + terminal Kanban + local web board, optional MCP | [MrLesk/Backlog.md](https://github.com/MrLesk/Backlog.md): MIT, 7.5k stars, pushed 25 Nov 2026. Works with Claude Code, Codex, Gemini CLI, Kiro, Cursor. Tasks have acceptance criteria and a Definition of Done; "one task = one context window = one PR"; tasks stay in git as a permanent record. `backlog init` writes agent instructions into AGENTS.md. | **Best v1.** Plain files, zero server, you can read and edit it by hand. |
| **Beads (`bd`)** | Git-backed graph issue tracker for agents, Dolt-powered | [gastownhall/beads](https://github.com/gastownhall/beads) (moved from `steveyegge/beads`): MIT, 29.2k stars, pushed 29 Nov 2026. Hash IDs avoid merge collisions, `bd ready` lists unblocked work, `bd update --claim` is an atomic claim, "memory decay" summarizes old tasks, `bd init` writes AGENTS.md and Claude/Codex/Cursor integrations. Yegge: "over 650k downloads" ([post](https://x.com/Steve_Yegge/status/2071281322988097710), 425 likes). | Best **upgrade** once several agents run in parallel and dependencies matter. Heavier (Dolt). |
| **task-master** | AI task manager for Cursor/Windsurf/etc. | [eyaltoledano/claude-task-master](https://github.com/eyaltoledano/claude-task-master): 28.6k stars, license "NOASSERTION", last push 28 Apr 2026. | Skip: older, license unclear, needs model API keys. |
| **GitHub Issues as the queue** | Assign an issue to Copilot, Claude or Codex; they open a PR | [Docs: kick off a task with Copilot agents](https://docs.github.com/en/copilot/how-tos/copilot-on-github/use-copilot-agents/kick-off-a-task), [third-party coding agents](https://docs.github.com/en/copilot/concepts/agent-capabilities/about-agents/about-third-party-coding-agents), [Claude Code GitHub Actions](https://code.claude.com/docs/en/github-actions). Assignment has **no lock**: two agents can take the same issue. | Good for kicking a task off from your phone; not as the source of truth. |

**What X says**
- The pain is real: [@alphabatcher](https://x.com/alphabatcher/status/2061310441205194828) (24 likes): "Your repo syncs through GitHub. Your agent sessions do not" and the handoff loses audience, tradeoffs, rejected approaches. [@DanKornas](https://x.com/DanKornas/status/2110369793773551880) (37 likes): "Multi-agent work gets messy when the handoff lives in chat" (Joxo, a shared project layer). [@kevinkern](https://x.com/kevinkern/status/2065152449027924195) (18 likes): planr, a task graph "inside your repo" where agents log exactly what changed. [@DanKornas](https://x.com/DanKornas/status/2104095939187097741) (22 likes): GAAI, folder-based governance for AI coding in a git project.
- A popular working combo: Matt Pocock's skills for planning plus Beads for tasks, run as `bd ready` -> `bd update --claim` -> implement ([@Layton_Gott](https://x.com/Layton_Gott/status/2124269402073809337), 189 likes, 405 bookmarks).
- Trend direction: Karpathy says the next step for autoresearch is "asynchronously massively collaborative for agents... to emulate a research community" ([post](https://x.com/karpathy/status/2030705271627284816), 7,504 likes).
- I could not verify the repo behind the viral "Loop Engineering" post ([@hasantoxr](https://x.com/hasantoxr/status/2070287852999717314), 1,646 likes), so I am not relying on it. **Unverified.**

**Recommended convention (one, simple): "one task file, one branch, one PR, one handoff section."** Details in Part 2.

### 4. ClickHouse open source as the database

**Facts**
- [ClickHouse/ClickHouse](https://github.com/clickhouse/clickhouse): Apache-2.0, 51.2k stars, pushed 29 Nov 2026. Columnar, built for append-heavy analytics. It is a very natural fit for immutable event/variant/score rows.
- **Cloud and Vercel:** pricing is usage-based, compute metered per minute and scales to zero when idle; Basic tier up to 1 TB storage and 8-12 GiB memory; **free = $300 credit over 30 days, then pay-as-you-go**. Open source is "free forever" if you self-host. Source: [ClickHouse Cloud pricing](https://clickhouse.com/pricing.md), [cloud tiers](https://clickhouse.com/docs/products/cloud/features/cloud-tiers). Vercel integration is through **Vercel Connect** (`vercel connect create clickhouse`, short-lived credentials via `@vercel/connect`), and one source describes it as *not* a Vercel Marketplace listing: [Vercel Connect: ClickHouse](https://vercel.com/connect/clickhouse). Re-check the Marketplace page before relying on either route.
- **Vector search** is GA since ClickHouse 25.8, but the HNSW index must fit in RAM and suits immutable or rarely-changing data; pgvector is more mature for frequently-updated rows ([GA PR](https://github.com/ClickHouse/ClickHouse/pull/85888), [docs](https://clickhouse.com/docs/reference/engines/table-engines/mergetree-family/annindexes)).
- **ClickHouse now sells Postgres too.** Managed Postgres went GA (on AWS) and ClickHouse acquired Xata on 9 Nov 2026; branching/scale-to-zero for agents is "coming in the months ahead", not shipped yet. It ships `pg_clickhouse` and CDC (WalShadow/ClickPipes) for "Postgres for the app, ClickHouse for analytics." Source: [ClickHouse announcement](https://clickhouse.com/blog/managed-postgres-ga-xata-acquisition), [Xata is joining ClickHouse](https://xata.io/blog/xata-is-joining-clickhouse).
- **Supabase free plan** (Avi already has the connector): 500 MB DB per project, pgvector available, projects pause after about a week of inactivity ([pricing](https://supabase.com/pricing), [pausing](https://supabase.com/docs/guides/platform/free-project-pausing), [pgvector](https://supabase.com/docs/guides/database/extensions/pgvector)). **Neon** free: 1 GB per project, scale-to-zero, a DB branch per Vercel preview deployment ([Neon plans](https://neon.com/docs/introduction/plans), [Neon on Vercel](https://vercel.com/marketplace/neon)).

**What X says:** [@ClickHouseDB](https://x.com/ClickHouseDB/status/2123129995639857396) (17 likes) pitches "Postgres for your application, ClickHouse for real-time analytics." [@bensicard](https://x.com/bensicard/status/2120860627535118444) (34 likes) reads the Xata deal the same way. A founder reports the migration order Avi would follow, Postgres first then ClickHouse for append-only: [@DylanAnder](https://x.com/DylanAnder/status/2082996506148106541) (16 likes). Hatchet runs ClickHouse for task logs and Postgres as an open-source log sink: [@abelanger5](https://x.com/abelanger5/status/2092610715546763343) (54 likes).

**Honest recommendation (hybrid, staged)**
- **Today:** WithAvi's data is tiny. Even at 1,000 X posts and 50 variants per day you add well under a million rows a year, which Postgres handles without noticing. ClickHouse would be overkill for the showcase on day one.
- **But design for it.** Use an append-only event envelope (below) so moving events to ClickHouse later is a copy job, not a redesign.
- **Where ClickHouse genuinely earns its place** is the *private trading side*: market ticks, order-book snapshots, per-post sentiment time series. That is high-volume, append-only, aggregated by time window. Keep it out of the public repo.
- **Plan:** Supabase Postgres (+pgvector) = app state + events + embeddings now. ClickHouse OSS in Docker on your runner box (free) once you have a real analytics query that is slow, or as a learning/trading project. Move to ClickHouse Cloud only if you want to stop running it yourself, knowing there is no permanent free tier.

### 5. Designing Data-Intensive Applications (2nd edition)

- **Status:** the 2nd edition by Martin Kleppmann and Chris Riccomini was published by O'Reilly in **March 2026** (print date 24 Mar 2026, 670 pages, ISBN 9781098119065; O'Reilly lists it as February 2026 online). Sources: [Kleppmann's page](https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html), [O'Reilly](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/), [dataintensive.net](https://dataintensive.net).
- Chapters that matter here (2nd edition numbering, confirmed on O'Reilly): Ch 3 Data Models and Query Languages (contains **Event Sourcing and CQRS**), Ch 5 Encoding and Evolution, Ch 6 Replication, Ch 7 Sharding, Ch 11 Batch Processing (incl. serving derived data), Ch 12 Stream Processing, Ch 14 Doing the Right Thing (privacy, accountability, relevant to scraping X).
- X is thin on this: reading-list posts only ([@javinpaul](https://x.com/javinpaul/status/2032487679661912075), 10 likes; [@purviigandhi09](https://x.com/purviigandhi09/status/2085328556083786013), 9 likes, Ch 3 notes). The book itself is the source; the mapping below is my own.

**Eight principles mapped to concrete WithAvi decisions**

| # | DDIA principle | WithAvi decision |
| --- | --- | --- |
| 1 | **Append-only log / event sourcing** (Ch 3): store facts as immutable events, derive state | One `events` table. Nothing is ever UPDATEd. "Variant 12 won" is a new event, not a flag flip. |
| 2 | **Immutability of raw data** | Raw X posts, screenshots, clips stored once, addressed by content hash, never edited. Corrections are new events pointing at the old one. This is Karpathy's "raw sources are immutable" layer too. |
| 3 | **Derived data** (Ch 11): system of record vs. rebuildable views | Scores, embeddings, `related` links, the /evolution tree, and the Obsidian vault are all *derived*. Delete them and a script rebuilds them from events + raw. |
| 4 | **Batch vs. stream** (Ch 11, 12) | Loop cycles are *batch* (run, finish, record). The live /evolution page is a light *stream* (poll or SSE the event table). No Kafka; at this scale a table plus a cursor is the log. |
| 5 | **Schema evolution** (Ch 5) | Every event carries `schema_version` and a JSON `payload`. Changes are additive only (new optional fields). Schemas live in `packages/schema` (Zod), shared by web and worker. Old events always stay readable. |
| 6 | **Partitioning / sharding** (Ch 7): so capacity is never a wall | Key events by `(kind, ts)`. Postgres: monthly partitions when a table passes about 10M rows. ClickHouse later: `PARTITION BY toYYYYMM(ts)`, `ORDER BY (kind, ts)`. Big blobs go to object storage; the DB only holds URL + hash. Cold months can be exported to Parquet. |
| 7 | **Idempotent writes under at-least-once delivery** (Ch 12) | Event ID = ULID; ingested items are deduped by `content_hash`. Re-running a cycle can never double-count a post or a score. |
| 8 | **Provenance and reliability** (Ch 1, Ch 14) | Each variant/score event records model name+version, prompt version, rulebook version, seed. You can always answer "why did the system think this was good?" Also a privacy checklist for third-party X content. |

### 6. Harness for the self-improving loop

**Verified building blocks**
- **Karpathy's autoresearch** ([karpathy/autoresearch](https://github.com/karpathy/autoresearch), 100.7k stars; announced in [this post](https://x.com/karpathy/status/2030371219518931079), 28,104 likes, 38,583 bookmarks, 11.2M impressions). Design, from the repo itself: an agent edits **one file** (`train.py`); an **immutable evaluator** (`prepare.py`) the agent may not touch; a **fixed 5-minute budget** per run; **one metric** (`val_bpb`); keep if better, revert if not; every run logged to `results.tsv` on a branch `autoresearch/<tag>`; a **simplicity criterion** (deleting code for equal score is a win); and the human edits only `program.md`, "essentially a super lightweight skill." Karpathy's result: about 20 additive improvements found in ~2 days ([post](https://x.com/karpathy/status/2031135152349524125), 19,358 likes). Copycats show the pattern is general, e.g. autokernel ([@Akashi203](https://x.com/Akashi203/status/2031533857082646769), 1,804 likes).
- **DSPy + GEPA** for optimizing the loop's *own prompts*. [GEPA](https://arxiv.org/abs/2507.19457) ("Reflective Prompt Evolution Can Outperform Reinforcement Learning") mutates prompts using execution traces and text feedback, and keeps a **Pareto set** (candidates best on at least one example) to avoid local optima. API: `dspy.GEPA(...).compile(student, trainset, valset)`. Docs: [dspy.ai GEPA](https://dspy.ai/current/api/optimizers/GEPA/overview/). Repos: [stanfordnlp/dspy](https://github.com/stanfordnlp/dspy) (MIT, 39.3k stars), [gepa-ai/gepa](https://github.com/gepa-ai/gepa) (MIT, 7.6k stars). X: [@Trumpyla](https://x.com/Trumpyla/status/2053588953257971798) (140 likes) on DSPy+GEPA covering the agent-optimization stack; [@i_amanchadha](https://x.com/i_amanchadha/status/2080856252687745093) (173 likes) primer on autoresearch and harness engineering.
- **Evals:** Anthropic recommends combining **code-based graders** (tests, static checks), **model-based graders** (rubrics, pairwise, multi-judge), and occasional human review; run multiple trials; use pass@k (at least one success) vs pass^k (all succeed). Source: [Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents).
- **Harness engineering** (OpenAI): mechanical enforcement through linters/CI, progressive disclosure, and a doc-gardening agent ([source](https://openai.com/index/harness-engineering/)).

**The catch for design work:** autoresearch works because `val_bpb` is one trustworthy number. Taste is not. So WithAvi's score is **layered**: hard gates first (cheap, deterministic), then a soft score, then you.

**Harness design**
1. **Mutable surface:** one component file per branch.
2. **Immutable referee** (agent cannot edit it): `packages/rulebook` (the 40+ rules as machine checks where possible) + the scoring script + the budget file.
3. **Gate stage (pass/fail, deterministic):** type-check, build, lint, rulebook checks (banned colors, banned phrases like "revolutionary", no CTA buttons), Lighthouse/a11y budget, screenshot renders without errors.
4. **Soft score:** a vision-language critic from a *different model than the generator*, scored against the rubric and for **novelty** (embedding distance from everything already in the archive).
5. **Human pick:** thumbs up/down plus a one-line reason, stored as an event. This is your real training data.
6. **Meta-optimizer (later):** GEPA tunes the generator and critic prompts from the archive of picks, with your picks as the validation set.
7. **Program file:** `loop/program.md` is the only thing you edit to steer it, same as Karpathy's.

**Stop conditions (all enforced by the runner, not by the agent)**
- **Budget:** hard cap per cycle on dollars, tokens, and wall-clock (fixed time box like autoresearch).
- **Round cap:** at most 3 to 5 rounds per component per cycle.
- **Plateau:** stop when the best score improves by less than epsilon for 2 rounds in a row.
- **Gate streak:** stop after N consecutive gate failures (the generator is stuck).
- **Novelty floor:** discard candidates too close to the archive; stop when nothing new clears the floor.
- **Human stop:** a pick, a "stop" file in the repo, or a flag in the DB ends the cycle immediately (kill switch).
- **No self-edit:** the agent never edits the referee, the rulebook, or the budget; output only goes through a PR, never straight to `main`. (Research in `generative-system.md` shows loops that run past the plateau start gaming their own judge.)

### 7. Obsidian / knowledge graph, auto-correlated entries

**Facts**
- **Karpathy's "LLM Wiki" pattern** ([original post](https://x.com/karpathy/status/2039805659525644595), 61,095 likes; [idea-file follow-up](https://x.com/karpathy/status/2040470801506541998), 26,770 likes; [gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)). Three layers: **raw sources (immutable)**, **a wiki of LLM-maintained interlinked Markdown**, and **a schema doc** (CLAUDE.md/AGENTS.md). Three operations: **ingest** (one source may touch 10-15 pages), **query** (good answers get filed back as pages), **lint** (contradictions, orphans, stale claims, missing cross-references). Two special files: `index.md` (catalog) and `log.md` (append-only, with a greppable prefix like `## [2026-04-02] ingest | Title`). He uses Obsidian's graph view to see hubs and orphans, and mentions [tobi/qmd](https://github.com/tobi/qmd) for local BM25 + vector search. This is the closest match to what Avi describes.
- **Smart Connections** (free core plugin): finds semantically related notes using **local embeddings by default, no API key**, works offline after the model downloads, stores its index in `.smart-env/` ([site](https://smartconnections.app/smart-connections/), [FAQ](https://smartconnections.app/smart-connections/faq/), [repo](https://github.com/brianpetro/obsidian-smart-connections): 5.6k stars, license "NOASSERTION", pushed 27 Nov 2026).
- **Graphify** ([Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify), Apache-2.0, 154.6k stars per GitHub API; repo moved from `safishamsi/graphify`): turns a folder of code/docs/configs into a queryable knowledge graph and an Obsidian vault. Posted within hours of Karpathy's post ([@Trisha_Techie](https://x.com/Trisha_Techie/status/2050075930593534340), 94 likes; [@nrqa__](https://x.com/nrqa__/status/2043728461286826438)). Optional later.
- **X signal:** a Claude Code plugin that builds a searchable knowledge graph from an Obsidian vault ([@daniel_mac8](https://x.com/daniel_mac8/status/2068384508077105538), 1,841 likes, 3,725 bookmarks); "LLM Wiki" desktop app, Obsidian-compatible ([@hasantoxr](https://x.com/hasantoxr/status/2098766600828854358), 656 likes); a note that "half of X is now hand-wiring Obsidian to Claude Code" ([@akshay_pachaar](https://x.com/akshay_pachaar/status/2074850500441522457), 298 likes). Treat the plugin/app claims as popularity, not endorsement; I did not test them.
- **Vector search choice:** pgvector on Supabase is the pragmatic default for frequently-updated rows; ClickHouse vector search suits large immutable sets (see item 4).

**Recommended v1 (simple, three moving parts)**
1. **Markdown + wikilinks + frontmatter** is the knowledge layer. Folder `vault/` opens directly as an Obsidian vault; the free graph view shows hubs and orphans.
2. **Embeddings in pgvector.** A nightly job embeds new entries and writes the top-5 neighbours above a similarity threshold into each note's `related:` frontmatter and a `## Related` block as `[[wikilinks]]`. Because it is derived data, it can be rebuilt any time.
3. **Smart Connections inside Obsidian** for *you*, as a human-side "related notes" panel. The pgvector job is for *agents* and the site. Two readers, one vault.
Add GraphRAG-style community summaries only after the vault passes a few thousand notes. It would be premature at v1.

---

## Part 2. The ONE recommended architecture

### 2.1 Repo folder tree (monorepo, pnpm workspaces + Turborepo)

```text
withavi/
├── AGENTS.md                  # ~100 lines: a MAP. Commands, rules summary, where things live.
├── CLAUDE.md                  # one line: @AGENTS.md  (+ Claude-only notes, if any)
├── ARCHITECTURE.md            # this doc, condensed: data flow + decisions
├── DESIGN_RULES.md            # existing rulebook (human-readable source of truth)
├── package.json               # pnpm workspace root + turbo scripts
├── pnpm-workspace.yaml
├── turbo.json
├── apps/
│   ├── web/                   # Next.js site (FRONTEND). Vercel Root Directory = apps/web
│   │   └── AGENTS.md          # frontend-only rules: tokens, motion, component conventions
│   └── worker/                # BACKEND runner: ingest, loop, scoring, vault build
│       ├── AGENTS.md          # backend-only rules: idempotency, budgets, no-edit referee
│       └── src/ (ingest/ loop/ critic/ derive/)
├── packages/
│   ├── schema/                # event envelope + payload Zod schemas (shared web+worker)
│   ├── rulebook/              # DESIGN_RULES as machine checks + tokens.json/tokens.css
│   └── ui/                    # (later) shared components, Avi poses
├── loop/
│   ├── program.md             # the ONLY file you edit to steer the loop (Karpathy-style)
│   ├── budget.yml             # $/tokens/time/round caps, plateau epsilon (agent can't edit)
│   └── runs/                  # per-cycle summaries (results.tsv-style); big blobs elsewhere
├── backlog/                   # Backlog.md: tasks/ completed/ decisions/ docs/
├── docs/
│   ├── index.md               # catalog of every doc, one line each
│   ├── LOG.md                 # append-only: "## [YYYY-MM-DD] agent | task-id | summary"
│   ├── design-docs/  data/  references/
│   └── research/              # move current research/*.md here
├── vault/                     # Obsidian vault (derived notes + your notes) [see Open Q: public?]
│   ├── raw/                   # immutable captures (gitignored if it holds X text)
│   ├── wiki/                  # entities, concepts, variants (wikilinks, frontmatter)
│   ├── index.md  log.md
│   └── .obsidian/ .smart-env/ # gitignored
├── supabase/migrations/       # events table, pgvector, partitions
└── .github/workflows/         # CI: lint, typecheck, docs-lint (freshness/links), preview checks
```

Notes on this tree:
- **Frontend/backend split** = `apps/web` (Vercel) vs `apps/worker` (your box or a small VPS or GitHub Actions). Shared contracts only through `packages/schema`.
- The worker can be TypeScript to keep one language. If you want Python (Granite, DSPy/GEPA), keep it in `apps/worker` with a `package.json` wrapper whose scripts call Python, so Turborepo can still run `turbo run test`. That wrapper is my suggestion; I did not find a verified canonical X thread for it.
- Per-folder **AGENTS.md** only in `web/` and `worker/`. Not one per folder; stale rules rot.
- Keep trading logic and market data out of this public repo. Put them in a private repo that implements the same `packages/schema` envelope.

### 2.2 Data flow

```mermaid
flowchart LR
  subgraph Sources
    X[X posts via API]
    NOTES[Your notes and picks]
  end

  subgraph Worker["apps/worker (runner box / GH Actions)"]
    ING[Ingest + dedupe by content_hash]
    DER[Derive: scores, embeddings, related links]
    GEN[Generator model A: variants of ONE component]
    GATE[Hard gates: build, lint, rulebook, a11y]
    CRIT[Critic model B: rubric + novelty]
    VAULT[Vault builder]
  end

  subgraph Data["Supabase Postgres + pgvector + object storage"]
    RAW[(Raw store: immutable blobs by hash)]
    EVT[(events: append-only log)]
    VEC[(embeddings)]
  end

  subgraph Vercel
    PREV[Preview deployment per variant]
    WEB[apps/web: site + /evolution tree]
  end

  X --> ING --> RAW
  ING --> EVT
  EVT --> DER --> VEC
  DER --> EVT
  EVT --> GEN --> PREV --> GATE --> CRIT --> EVT
  EVT --> VAULT --> VLT[vault/ Obsidian markdown + wikilinks]
  VEC --> VAULT
  NOTES --> VLT
  EVT -->|poll / SSE| WEB
  CRIT --> PICK{{Human pick}}
  PICK --> EVT
  PICK -->|winner| PR[Pull request -> merge to main]
  PR --> WEB
  EVT -. later: outbox copy .-> CH[(ClickHouse OSS: analytics + private trading ticks)]
```

**Event envelope (the one schema everything shares):**
```text
events(
  id            ulid primary key,        -- sortable, idempotent
  ts            timestamptz not null,
  kind          text not null,           -- x_post.ingested | variant.generated | variant.gated |
                                         -- variant.scored | variant.picked | variant.merged |
                                         -- note.created | loop.started | loop.stopped
  entity_id     text,                    -- component / variant / post id
  parent_id     ulid,                    -- lineage: variant of what, correction of what
  actor         text,                    -- 'avi-worker' | 'codex' | 'claude' | 'cursor' | 'avinash'
  schema_version int not null,
  content_hash  text,                    -- dedupe + points into raw store
  provenance    jsonb,                   -- model, prompt/rulebook version, seed
  payload       jsonb not null
)
```

### 2.3 Which database for what

| Data | Where (now) | Later |
| --- | --- | --- |
| App state, events, picks, scores | **Supabase Postgres** (free: 500 MB, pauses after about a week idle; a cron ping or daily run prevents that) | Same, partitioned by month |
| Embeddings / similarity | **pgvector** in the same DB | ClickHouse vector search only for large immutable sets |
| Screenshots, clips, raw captures | **Object storage** (Supabase Storage or Vercel Blob); DB holds URL + hash | Same, cold months to Parquet |
| Heavy analytics, trading ticks, sentiment time series | not needed yet | **ClickHouse OSS** (Docker on your box) fed by an outbox copy of `events`; **private**, not in this repo |
| Human-readable knowledge | `vault/` markdown (derived + your notes) | Same |

### 2.4 Agent-coordination convention (one rule set)

1. **Source of truth for work = `backlog/` (Backlog.md).** One Markdown file per task with acceptance criteria. `backlog init` also wires AGENTS.md for Claude, Codex and Cursor.
2. **One task = one branch (`task-NNN-short-name`) = one PR.** No agent works without a task file.
3. **Claim by commit.** Set `status: In Progress` and `assignee: @codex` (or `@claude`, `@cursor`, `@grok-bot`), commit and push *before* editing code. Before claiming, `git pull` and check no one else has it. (GitHub assignment alone has no lock, so the pushed commit is the lock.)
4. **Handoff section in the same file**, written when stopping, finished or not: *Done / Not done / Files touched / How I verified / Gotchas / Next step.* A fresh agent should need nothing else.
5. **Append one line to `docs/LOG.md`** per task transition, prefix `## [YYYY-MM-DD] agent | task-id | summary`, greppable (`grep "^## \[" docs/LOG.md | tail`).
6. **Decisions go in `backlog/decisions/`** with the rejected options listed (this is exactly the context @alphabatcher says gets lost between sessions).
7. **Merge gate = CI + you.** Agents open PRs; only you merge to `main`.
8. **GitHub Issues are the inbox, not the board.** Idea from your phone: open an issue; an agent turns it into a task file.
9. **Upgrade path:** if you start running several agents in parallel with real dependencies, move the task layer to Beads (`bd ready`, atomic `--claim`) and keep everything else.
10. Never put instructions only under `.agents/` (Claude Code does not read that folder).

### 2.5 Obsidian / graph approach (v1)

See item 7. In one line: **`vault/` is Markdown with frontmatter and wikilinks; a nightly worker job embeds new entries into pgvector and writes `related:` links; Obsidian graph view + Smart Connections are your viewers; a weekly lint pass finds orphans and contradictions.** `raw/` is immutable; `wiki/` is machine-maintained; your own notes live beside it.

### 2.6 Harness and stop rules

See item 6. In one line: **agent edits one file, an immutable referee runs hard gates then a different-model critic scores quality and novelty, you pick, winners ship by PR, and the runner (not the agent) enforces budget, round cap, plateau, gate-streak, novelty-floor and a kill switch.**

---

## Part 3. Phased plan (sized for a solo student)

Estimates are for a person working alongside agents, not agent wall-clock time.

### Now (about 1 weekend, 6-8 hours)
1. **Wait for the cloud agent's v1 PR to land, then restructure.** Doing the split while it builds will cause merge conflicts. About 1 hour after the merge: move to `apps/web`, add `pnpm-workspace.yaml` + `turbo.json`, re-point the Vercel Root Directory.
2. **Write `AGENTS.md` (about 100 lines), `CLAUDE.md` (one line), `docs/index.md`, `ARCHITECTURE.md`.** About 1 hour.
3. **`backlog init`** and turn Part 3 into tasks. About 30 minutes.
4. **`packages/schema`**: event envelope + three kinds (`x_post.ingested`, `variant.scored`, `variant.picked`). About 1 hour.
5. **Supabase:** `events` table + pgvector enabled + storage bucket. About 1 hour.
6. **Information dump begins:** a simple ingest script writing raw captures + events (the "dump first, filter later" you asked for). About 2 hours.
7. **Decide the privacy question** (Open question 1) before dumping any real X text into git.

### Next (2-4 weeks, a few hours per week)
- Worker runner with `loop/budget.yml` and the stop rules; hard gates from the rulebook (about 1 weekend).
- Critic using a different model plus novelty score; write picks as events (about 1 weekend).
- Embedding job + `vault/` builder with `related:` links; install Smart Connections locally (about half a weekend).
- Docs lint in CI (freshness and links) and a weekly "doc-gardener" agent run (a few hours).
- /evolution page reads the event stream.

### Later (when there is a reason)
- ClickHouse OSS in Docker for trading ticks and analytics (when a real query is slow or you want the trading dataset).
- GEPA/DSPy on generator and critic prompts using accumulated picks (needs about 50+ labeled picks to be meaningful; my estimate).
- Style LoRA once you have 10-20 approved Avi drawings (from the earlier research).
- Beads instead of Backlog.md if you run parallel agents.
- GraphRAG-style summaries when the vault is in the thousands of notes.
- llms.txt for the public site.

---

## Part 4. Open questions for Avi

1. **Public vs. private repo.** The repo is public today. Do you want trading logic, raw X post text, and the vault in a private repo, with only the showcase public? (My recommendation: yes. Also check X's developer terms on storing and redistributing post content before committing any.)
2. **Where does the worker run?** Your laptop, a home/VPS box, or GitHub Actions? This decides how often the loop can run (Vercel Hobby cron is once per day and functions cap at 5 minutes).
3. **Language for the worker:** TypeScript only, or Python for Granite and DSPy/GEPA?
4. **Is the trading pipeline part of this repo at all,** or separate with its own database? (ClickHouse really belongs on that side.)
5. **ClickHouse motivation:** learning it, or an actual need? If learning, run OSS in Docker now at $0 and mirror events. If need, we wait for the trigger.
6. **Budget** for model calls per cycle (generator, critic, embeddings), so `loop/budget.yml` has real numbers.
7. **Which critic model**, and are you OK with it being a different vendor from the generator?
8. **Obsidian:** does your existing vault stay separate and this one is project-only, or should they merge?
9. **How many agents will really run at once?** One or two means Backlog.md is plenty; three or more in parallel means start with Beads.
10. **Who merges?** Confirm you are the only one who merges to `main`.

---

## Source index (all checked)

**X (public_metrics read 28 Nov 2026):** [@karpathy autoresearch](https://x.com/karpathy/status/2030371219518931079) · [@karpathy results](https://x.com/karpathy/status/2031135152349524125) · [@karpathy collaborative agents](https://x.com/karpathy/status/2030705271627284816) · [@karpathy LLM Knowledge Bases](https://x.com/karpathy/status/2039805659525644595) · [@karpathy idea file](https://x.com/karpathy/status/2040470801506541998) · [@Steve_Yegge on Beads](https://x.com/Steve_Yegge/status/2071281322988097710) · [@vercel Vercel CI](https://x.com/vercel/status/2115526935636021696) · [@ClickHouseDB](https://x.com/ClickHouseDB/status/2123129995639857396) · [@bensicard](https://x.com/bensicard/status/2120860627535118444) · [@abelanger5](https://x.com/abelanger5/status/2092610715546763343) · [@DylanAnder](https://x.com/DylanAnder/status/2082996506148106541) · [@alphabatcher](https://x.com/alphabatcher/status/2061310441205194828) · [@DanKornas Joxo](https://x.com/DanKornas/status/2110369793773551880) · [@kevinkern planr](https://x.com/kevinkern/status/2065152449027924195) · [@Layton_Gott](https://x.com/Layton_Gott/status/2124269402073809337) · [@daniel_mac8](https://x.com/daniel_mac8/status/2068384508077105538) · [@hasantoxr LLM Wiki](https://x.com/hasantoxr/status/2098766600828854358) · [@Trumpyla](https://x.com/Trumpyla/status/2053588953257971798) · [@i_amanchadha](https://x.com/i_amanchadha/status/2080856252687745093) · [@MichaelLocus](https://x.com/MichaelLocus/status/2113983211093033170)

**Web/GitHub:** [agents.md](https://agents.md) · [OpenAI harness engineering](https://openai.com/index/harness-engineering/) · [Claude Code memory](https://code.claude.com/docs/en/memory) · [Cursor rules](https://cursor.com/docs/rules) · [Codex AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md.md) · [Vercel Turborepo](https://vercel.com/docs/monorepos/turborepo) · [Vercel limits](https://vercel.com/docs/limits) · [Backlog.md](https://github.com/MrLesk/Backlog.md) · [Beads](https://github.com/gastownhall/beads) · [ClickHouse pricing](https://clickhouse.com/pricing.md) · [Vercel Connect ClickHouse](https://vercel.com/connect/clickhouse) · [ClickHouse + Xata](https://clickhouse.com/blog/managed-postgres-ga-xata-acquisition) · [Supabase pricing](https://supabase.com/pricing) · [Neon plans](https://neon.com/docs/introduction/plans) · [DDIA 2e (Kleppmann)](https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html) · [DDIA 2e (O'Reilly)](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/) · [karpathy/autoresearch](https://github.com/karpathy/autoresearch) · [Karpathy LLM Wiki gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) · [DSPy GEPA](https://dspy.ai/current/api/optimizers/GEPA/overview/) · [GEPA paper](https://arxiv.org/abs/2507.19457) · [Anthropic evals](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) · [Smart Connections](https://smartconnections.app/smart-connections/) · [Graphify](https://github.com/Graphify-Labs/graphify)

## Sources
Every external source cited above, as a link.
- [vercel.com/docs/monorepos/turborepo](https://vercel.com/docs/monorepos/turborepo)
- [vercel.com/docs/monorepos](https://vercel.com/docs/monorepos)
- [turborepo.dev/docs/guides/ci-vendors/vercel](https://turborepo.dev/docs/guides/ci-vendors/vercel)
- [x.com/vercel/status/2115526935636021696](https://x.com/vercel/status/2115526935636021696)
- [vercel.com/docs/schedules/cron-jobs/usage-and-pricing](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing)
- [vercel.com/docs/limits](https://vercel.com/docs/limits)
- [vercel.com/docs/workflows/pricing](https://vercel.com/docs/workflows/pricing)
- [agents.md](https://agents.md)
- [github.com/agentsmd/agents.md](https://github.com/agentsmd/agents.md)
- [code.claude.com/docs/en/memory](https://code.claude.com/docs/en/memory)
- [learn.chatgpt.com/docs/agent-configuration/agents-md.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md.md)
- [github.com/openai/codex/issues/54755](https://github.com/openai/codex/issues/54755)
- [cursor.com/docs/rules](https://cursor.com/docs/rules)
- [openai.com/index/harness-engineering/](https://openai.com/index/harness-engineering/)
- [northlineresearch.org/blog/ai-agents-markdown-llms-txt-fetch-study](https://northlineresearch.org/blog/ai-agents-markdown-llms-txt-fetch-study)
- [spiritroom.app/blog/llms-txt-agents-md-what-agents-use/](https://spiritroom.app/blog/llms-txt-agents-md-what-agents-use/)
- [github.com/AnswerDotAI/llms-txt](https://github.com/AnswerDotAI/llms-txt)
- [x.com/MichaelLocus/status/2113983211093033170](https://x.com/MichaelLocus/status/2113983211093033170)
- [x.com/LingLiAI/status/2102105363763847651](https://x.com/LingLiAI/status/2102105363763847651)
- [x.com/capadotsh/status/2111745113760383236](https://x.com/capadotsh/status/2111745113760383236)
- [x.com/alperebicoglu/status/2079195695831978454](https://x.com/alperebicoglu/status/2079195695831978454)
- [github.com/MrLesk/Backlog.md](https://github.com/MrLesk/Backlog.md)
- [github.com/gastownhall/beads](https://github.com/gastownhall/beads)
- [x.com/Steve_Yegge/status/2071281322988097710](https://x.com/Steve_Yegge/status/2071281322988097710)
- [github.com/eyaltoledano/claude-task-master](https://github.com/eyaltoledano/claude-task-master)
- [docs.github.com/en/copilot/how-tos/copilot-on-github/use-copilot-agents/kick-off-a-task](https://docs.github.com/en/copilot/how-tos/copilot-on-github/use-copilot-agents/kick-off-a-task)
- [docs.github.com/en/copilot/concepts/agent-capabilities/about-agents/about-third-party-c...](https://docs.github.com/en/copilot/concepts/agent-capabilities/about-agents/about-third-party-coding-agents)
- [code.claude.com/docs/en/github-actions](https://code.claude.com/docs/en/github-actions)
- [x.com/alphabatcher/status/2061310441205194828](https://x.com/alphabatcher/status/2061310441205194828)
- [x.com/DanKornas/status/2110369793773551880](https://x.com/DanKornas/status/2110369793773551880)
- [x.com/kevinkern/status/2065152449027924195](https://x.com/kevinkern/status/2065152449027924195)
- [x.com/DanKornas/status/2104095939187097741](https://x.com/DanKornas/status/2104095939187097741)
- [x.com/Layton_Gott/status/2124269402073809337](https://x.com/Layton_Gott/status/2124269402073809337)
- [x.com/karpathy/status/2030705271627284816](https://x.com/karpathy/status/2030705271627284816)
- [x.com/hasantoxr/status/2070287852999717314](https://x.com/hasantoxr/status/2070287852999717314)
- [github.com/clickhouse/clickhouse](https://github.com/clickhouse/clickhouse)
- [clickhouse.com/pricing.md](https://clickhouse.com/pricing.md)
- [clickhouse.com/docs/products/cloud/features/cloud-tiers](https://clickhouse.com/docs/products/cloud/features/cloud-tiers)
- [vercel.com/connect/clickhouse](https://vercel.com/connect/clickhouse)
- [github.com/ClickHouse/ClickHouse/pull/85888](https://github.com/ClickHouse/ClickHouse/pull/85888)
- [clickhouse.com/docs/reference/engines/table-engines/mergetree-family/annindexes](https://clickhouse.com/docs/reference/engines/table-engines/mergetree-family/annindexes)
- [clickhouse.com/blog/managed-postgres-ga-xata-acquisition](https://clickhouse.com/blog/managed-postgres-ga-xata-acquisition)
- [xata.io/blog/xata-is-joining-clickhouse](https://xata.io/blog/xata-is-joining-clickhouse)
- [supabase.com/pricing](https://supabase.com/pricing)
- [supabase.com/docs/guides/platform/free-project-pausing](https://supabase.com/docs/guides/platform/free-project-pausing)
- [supabase.com/docs/guides/database/extensions/pgvector](https://supabase.com/docs/guides/database/extensions/pgvector)
- [neon.com/docs/introduction/plans](https://neon.com/docs/introduction/plans)
- [vercel.com/marketplace/neon](https://vercel.com/marketplace/neon)
- [x.com/ClickHouseDB/status/2123129995639857396](https://x.com/ClickHouseDB/status/2123129995639857396)
- [x.com/bensicard/status/2120860627535118444](https://x.com/bensicard/status/2120860627535118444)
- [x.com/DylanAnder/status/2082996506148106541](https://x.com/DylanAnder/status/2082996506148106541)
- [x.com/abelanger5/status/2092610715546763343](https://x.com/abelanger5/status/2092610715546763343)
- [martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html](https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html)
- [www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/)
- [dataintensive.net](https://dataintensive.net)
- [x.com/javinpaul/status/2032487679661912075](https://x.com/javinpaul/status/2032487679661912075)
- [x.com/purviigandhi09/status/2085328556083786013](https://x.com/purviigandhi09/status/2085328556083786013)
- [github.com/karpathy/autoresearch](https://github.com/karpathy/autoresearch)
- [x.com/karpathy/status/2030371219518931079](https://x.com/karpathy/status/2030371219518931079)
- [x.com/karpathy/status/2031135152349524125](https://x.com/karpathy/status/2031135152349524125)
- [x.com/Akashi203/status/2031533857082646769](https://x.com/Akashi203/status/2031533857082646769)
- [arxiv.org/abs/2507.19457](https://arxiv.org/abs/2507.19457)
- [dspy.ai/current/api/optimizers/GEPA/overview/](https://dspy.ai/current/api/optimizers/GEPA/overview/)
- [github.com/stanfordnlp/dspy](https://github.com/stanfordnlp/dspy)
- [github.com/gepa-ai/gepa](https://github.com/gepa-ai/gepa)
- [x.com/Trumpyla/status/2053588953257971798](https://x.com/Trumpyla/status/2053588953257971798)
- [x.com/i_amanchadha/status/2080856252687745093](https://x.com/i_amanchadha/status/2080856252687745093)
- [www.anthropic.com/research/demystifying-evals-for-ai-agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)
- [x.com/karpathy/status/2039805659525644595](https://x.com/karpathy/status/2039805659525644595)
- [x.com/karpathy/status/2040470801506541998](https://x.com/karpathy/status/2040470801506541998)
- [gist.github.com/karpathy/442a6bf555914893e9891c11519de94f](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)
- [github.com/tobi/qmd](https://github.com/tobi/qmd)
- [smartconnections.app/smart-connections/](https://smartconnections.app/smart-connections/)
- [smartconnections.app/smart-connections/faq/](https://smartconnections.app/smart-connections/faq/)
- [github.com/brianpetro/obsidian-smart-connections](https://github.com/brianpetro/obsidian-smart-connections)
- [github.com/Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify)
- [x.com/Trisha_Techie/status/2050075930593534340](https://x.com/Trisha_Techie/status/2050075930593534340)
- [x.com/nrqa__/status/2043728461286826438](https://x.com/nrqa__/status/2043728461286826438)
- [x.com/daniel_mac8/status/2068384508077105538](https://x.com/daniel_mac8/status/2068384508077105538)
- [x.com/hasantoxr/status/2098766600828854358](https://x.com/hasantoxr/status/2098766600828854358)
- [x.com/akshay_pachaar/status/2074850500441522457](https://x.com/akshay_pachaar/status/2074850500441522457)
