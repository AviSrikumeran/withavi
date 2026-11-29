---
title: "Front-end data pipeline: collect, filter, organize, correlate, feed the loop, monitor (plus buy list)"
date: 2026-11-28
summary: "One pipeline for design references, X, video, docs and HF data, built as the front-end trial run of the Granite data concept. Supabase Postgres + pgvector holds the events and links, Cloudflare R2 holds the blobs, ClickHouse waits until there is a reason. The X API is pay-per-use only ($0.005 per post read). Total spend is about $26/month at the start and $51/month once Supabase Pro is needed. Ponytail is DietrichGebert/ponytail."
status: research
author: Grok Bot for Avinash Sri-Kumeran
related: [../../PRINCIPLES.md, ../DESIGN_RULES.md, slm-design-loop.md, architecture.md, generative-system.md, agent-playbook.md]
---

# Front-end data pipeline

Researched Saturday, 28 Nov 2026 (America/Chicago). Prices, stars and licences were read from the sources linked inline on that day. Anything I could not verify is marked **UNVERIFIED**. Anything I worked out myself from other numbers is marked **ESTIMATE**.

**Why this exists.** Before Granite trades on real data, the same data concept gets a dry run on something cheaper to get wrong: front-end design. Same stages (collect, filter, organize, correlate, feed the system, monitor), lower stakes. If the loop in [`slm-design-loop.md`](slm-design-loop.md) improves a landing section, the same plumbing can later carry market ticks and X sentiment for the trading agent.

**Rules this file obeys** (from [`PRINCIPLES.md`](../../PRINCIPLES.md)): functional over full, one pick per job, nothing added that the next cycle will not use, and raw data is append-only while everything derived can be rebuilt.

---

## 0. Answers first

1. **Architecture in 6 lines**
   1. Connectors (X, crawler, HF, video, docs) write immutable raw captures to R2 and one `*.ingested` event each to an append-only `events` table.
   2. Filters reject by reason (duplicate, low quality, slop rule, licence tier) and log every rejection as an event. Nothing is deleted.
   3. Enrichers add derived features: DOM-extracted colour/type/motion tokens, SigLIP 2 image vectors, text vectors, video keyframes.
   4. Correlation builds `links` (vector neighbours, same-source, same-technique) and writes an Obsidian-compatible `vault/` with `related:` frontmatter.
   5. The loop reads it two ways: top-k retrieval plus a novelty distance for the generator, and `(chosen, rejected)` pairs from Avi's picks for later training.
   6. A monitor job writes freshness, rejection mix, critic drift, loop scores and spend as events; `/ops` plots them.
2. **Buy list total:** about **$26/month now**, **$51/month** after Supabase Pro triggers (§4). Only two paid items: the X API ($25 cap) and Supabase Pro ($25, later). Everything else is free or uses credits Avi already has.
3. **Ponytail** is [`DietrichGebert/ponytail`](https://github.com/DietrichGebert/ponytail) (MIT, 200,867 stars on 28 Nov 2026). It is a rules file that makes a coding agent write less code, not a compressor. Details in §5.
4. **Blocker to know about:** Avi said his bank account is not working. The X API needs a card to buy credits, so the X connector waits. Everything else in week 1 costs $0.
5. **Terms flag, important:** X's Developer Agreement bans using the X API or X Content "to fine-tune or train a foundation or frontier model" ([Developer Agreement](https://docs.x.com/developer-terms/agreement), clause (k)). Keep X text out of any Qwen or Granite training set. Use X for retrieval and for numeric signals. See §3.4.

---

## 1. The pipeline

```mermaid
flowchart LR
  subgraph SRC[Sources]
    X[X API<br/>posts, bookmarks]
    CR[Crawler<br/>Crawlee + Playwright]
    HF[Hugging Face<br/>datasets]
    VID[Video / motion<br/>own clips, Lottie, Rive]
    DOC[Docs / knowledge<br/>markdown, papers]
  end
  SRC --> ING[1 Ingest<br/>idempotent connectors]
  ING --> RAW[(2 Raw log<br/>R2 blobs + events table<br/>append-only)]
  RAW --> FIL[3 Filter<br/>dedupe, quality, slop, licence]
  FIL -->|rejects + reason| RAW
  FIL --> ENR[4 Enrich<br/>vectors, tags, colour/type/motion]
  ENR --> ORG[5 Organize<br/>refs, features, envelope, provenance]
  ORG --> COR[6 Correlate<br/>links + vault/]
  COR --> PLT[7 Plot<br/>/ops dashboards]
  COR --> FEED[8 Feed the loop<br/>retrieval + preference pairs]
  FEED --> GEN[Generator]
  GEN --> CRIT[Critic<br/>different model]
  CRIT --> PICK[Avi's picks]
  PICK -->|pick.recorded| RAW
  RAW --> MON[9 Monitor<br/>freshness, drift, scores, cost]
  CRIT --> MON
  MON --> PLT
  MON -.->|kill switch / pause source| ING
```

Two feedback edges matter. Avi's picks flow back into the raw log (so taste is data, not a chat message). The monitor can pause a source or stop the loop (the kill switch in [`PRINCIPLES.md`](../../PRINCIPLES.md) §10).

### 1.1 Stage by stage

#### Stage 1: Ingest (one connector per source)

| Source | Connector | Cadence | What it writes |
|---|---|---|---|
| **X** | Typed client over the X API v2: `GET /2/users/{id}/bookmarks` (cheapest), `GET /2/tweets/search/recent`, user timelines with `since_id` | Poll every 60 min. No filtered stream (§3.3) | `x_post.ingested` with post ID, author ID, public metrics, links, media keys. Full text to DB only |
| **Design references (web)** | Crawlee `PlaywrightCrawler` over a seed list (Awwwards/siteinspire/Land-book style pages, studio sites, design-system docs) | Nightly, capped at N pages | 3 viewports (390, 768, 1440), full-page WebP, DOM snapshot, computed styles, animation/transition list, `robots.txt` verdict |
| **Videos / motion clips** | Own recordings of the site, Lottie/Rive files whose licence allows it, and X media transiently (§3.4) | On demand | Source video or file in R2 (private), `video.ingested` |
| **Docs / knowledge** | Markdown, PDF, arXiv and docs pages fetched as text; the existing `docs/research/*.md` | On demand + weekly | `doc.ingested` with URL, hash, licence note |
| **HF datasets** | `datasets` streaming mode, filtered by `source_name` and licence before any row is kept | One-off per dataset | `ref.ingested` with dataset, row ID, licence tier. Sample only; never mirror a whole dataset |

Rules every connector follows (DDIA Ch 5 and Ch 9): the write is **idempotent** (key = `source + source_id + content_hash`, so a retry cannot double-insert), every call has a timeout and bounded retries, and a failed fetch is itself an event (`ingest.failed`) rather than a silent gap.

#### Stage 2: Raw immutable log

- **Blobs** (screenshots, video, DOM snapshots) go to R2 under a content-addressed key: `raw/{source}/{yyyy}/{mm}/{sha256}.{ext}`. Never overwritten.
- **Events** go to the append-only `events` table that [`architecture.md`](architecture.md) §2.2 already defines. This file adds event kinds, not a new table: `ref.ingested`, `ingest.failed`, `ref.rejected`, `ref.enriched`, `link.created`, `pick.recorded`, `monitor.snapshot`.
- **Nightly export**: yesterday's events as zstd-compressed NDJSON to `R2 /log/{date}.ndjson.zst`. This is the backup, and later it is the bulk-load source for ClickHouse.
- **Picks are also committed to git** as small JSONL (`apps/worker/data/picks/`). They are the one dataset that cannot be re-collected, they are tiny, and git is the best backup Avi already has.

#### Stage 3: Filter

Order matters: cheap checks first, so the expensive ones see fewer rows.

| Filter | How | Rejects when |
|---|---|---|
| **Exact dedupe** | `content_hash` (SHA-256 of the normalised capture) | Same hash already in the log |
| **Near dedupe** | Perceptual hash on screenshots; cosine ≥ threshold on vectors after stage 4 | Visually the same page at another URL. Threshold is tuned on a labelled sample, not guessed |
| **Quality** | Rendered at all, not a cookie wall or 404, viewport not blank, text legible (contrast check), not a template mill | Capture failed these |
| **Slop rules** | Run the code checks in [`ai-slop-blacklist.md`](ai-slop-blacklist.md) and [`DESIGN_RULES.md`](../DESIGN_RULES.md) against the DOM and computed styles | A reference shows a blacklisted pattern. It is kept as a **negative example**, tagged `slop:<rule>`, because rejected references teach the critic what "never this" looks like |
| **Licence tier** | Each source maps to a tier (below). The tier travels with the row forever | Tier D never enters a training export |

**Licence tiers** (the practical form of the risk map in [`slm-design-loop.md`](slm-design-loop.md) §6.3; not legal advice):

| Tier | Meaning | Allowed use |
|---|---|---|
| **A** | Own work, or permissive licence checked on the card (MIT, Apache-2.0, CC-BY with credit) | Retrieval, critic training, generator training, public repo |
| **B** | Public page, no licence, crawl allowed by `robots.txt` | **Private** analysis and derived features (colour, type scale, spacing, motion timing). No redistribution, no training on the raw page |
| **C** | Copyleft or mixed (e.g. GPL, "MIT" label over mixed upstream) | Private analysis only |
| **D** | X Content, or anything whose terms bar the use | Per §3.4: IDs and derived scores in the repo, text in the DB, never in training data |

#### Stage 4: Enrich

Extract from the DOM where you can; use vision only where you cannot. Computed styles are exact. A model's guess about a font size is not.

| Feature | Method | Output |
|---|---|---|
| **Colour** | Playwright: collect `getComputedStyle` colours weighted by painted area; cross-check with k-means on the screenshot in OKLCH | Palette (5–8 swatches), contrast pairs, saturation spread |
| **Type** | Playwright: font families, sizes, weights, line heights, letter spacing per element role | Type scale, ratio, number of families |
| **Layout** | Playwright: grid/flex usage, container widths, spacing multiples, section heights | Spacing unit, density, hero shape |
| **Motion (web)** | Playwright: read CSS `transition`/`animation` durations and easings from computed styles; list `requestAnimationFrame` libraries on the page (GSAP, Framer Motion, Lottie, Rive) | Durations, easing curves, spring-likeness. Compare with Phantom's measured spring values in [`DESIGN_RULES.md`](../DESIGN_RULES.md) |
| **Motion (video)** | `ffmpeg` to pull frames, PySceneDetect for cuts, mean frame-difference for movement energy | Keyframes, cut count, loop length, motion-energy curve |
| **Image vector** | **SigLIP 2 base** ([card](https://huggingface.co/google/siglip2-base-patch16-224), Apache-2.0) on each screenshot and keyframe | 768-d vector, stored as `halfvec` |
| **Text vector** | **Qwen3-Embedding-0.6B** ([card](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B), Apache-2.0) on docs, post text, copy | Text vector |
| **Tags** | The critic-side VLM from the SLM doc, only on rows that passed filters. Tags are suggestions; the DOM features above override them | `tags[]` with model + version |

Every derived row stores `model`, `model_version`, `prompt_or_script_hash`. If a model changes, features are recomputed into new rows and the old ones stay (DDIA Ch 11, "derived data"; Ch 5 schema evolution).

#### Stage 5: Organize (schema)

Tables on Supabase Postgres. The envelope is the one from [`architecture.md`](architecture.md) §2.2; these are the query-friendly views the pipeline maintains.

```text
refs(
  id ulid pk, source text, source_id text, url text, title text,
  license_tier char(1) not null, blob_key text, content_hash text unique,
  status text,             -- ingested | rejected | enriched | linked
  reject_reason text, captured_at timestamptz, event_id ulid references events(id)
)
features(ref_id, kind text, model text, model_version text,
         value jsonb, vec halfvec(768), created_at)      -- append-only, never updated
links(from_id, to_id, kind text, score real, created_at) -- vector_neighbour | same_technique | same_author | contradicts
picks(id ulid pk, brief_id, chosen_variant, rejected_variant, reason text, ts)
```

Rules: tables are **derived** from `events` and can be rebuilt by replaying it; `features` is insert-only; every row has a provenance pointer back to an event.

#### Stage 6: Correlate

1. **Vector links.** Nightly: for each new `refs` row, take top-k neighbours by cosine on the image vector (pgvector HNSW) and write `links`.
2. **Technique links.** Rows sharing a tag or a measured property (e.g. hero uses a 1.25 type ratio, 0.4 s ease-out) get a `same_technique` link. These are the links Avi will actually read.
3. **Vault.** A builder writes `vault/refs/{slug}.md` with frontmatter (`source`, `tier`, `palette`, `type_scale`, `related: [[...]]`) and a thumbnail link. Obsidian's graph view and Smart Connections do the rest, as already decided in [`architecture.md`](architecture.md) §2.5. The vault is a **derived view**: delete it and the builder recreates it.
4. **Correlation checks.** Plot "palette distance vs Avi's pick rate" and "motion duration vs pick rate". If a feature does not correlate with picks after about 100 picks, stop collecting it.

#### Stage 7: Plot

One `/ops` page on the site (Next.js + Recharts reading SQL views). Zero new tools, and it doubles as a showcase of the pipeline. Panels: ingest volume by source, rejection mix by reason, tier mix, freshness per source, palette/type scatter of the library, critic drift, loop score by round, X credit burn, cost per accepted variant. When ClickHouse arrives (§2), the same panels read it, or Grafana is added then, not before.

#### Stage 8: Feed the loop

| To the generator | To training (later) |
|---|---|
| Brief → embed → top-k tier-A/B references, shown as *features* (palette, type scale, motion numbers), not pasted pixels | `(chosen, rejected)` pairs from `picks`, joined with the briefs and the critic's scores |
| **Novelty distance:** cosine distance of each variant to its nearest reference. Too close to #N is rejected, per [`generative-system.md`](generative-system.md) §3(d) | SFT set: only variants that passed hard checks and were not rejected by Avi |
| A "never this" slice: the slop negatives, so the generator sees the failure shapes | Hard split: **frozen eval set of 60–100 briefs** that never enters any export ([`slm-design-loop.md`](slm-design-loop.md) §3.1) |
| | Export is filtered by tier. Tier D never leaves the DB |

#### Stage 9: Monitor

| Signal | How | Alert |
|---|---|---|
| **Freshness** | `now() − max(event_ts)` per source, event time not processing time | Source silent > 2× its cadence |
| **Volume anomaly** | Rows/day vs 14-day median | > 3× or < 0.2× |
| **Rejection mix** | Share per reason | One reason jumps (e.g. a site started blocking → `capture_failed`) |
| **Critic drift** | A fixed **canary set of 30 screenshots** with frozen scores, re-scored weekly by the live critic | Rank correlation with the frozen scores drops (**my starting threshold: below 0.85**; tune after 4 weeks) |
| **Judge vs Avi** | Agreement rate between critic ranking and Avi's picks | Falling for 3 rounds |
| **Loop scores** | Mean/best score per round, novelty per round | Plateau → stop rule fires |
| **Cost** | X credits via `GET /2/usage/tweets` ([docs](https://docs.x.com/x-api/getting-started/pricing)), Langfuse token cost, Modal/EC2 | Daily X spend > cap ÷ 30 × 2 |
| **Compliance** | Deleted-on-X posts removed within 24 h (§3.4) | Any overdue row |

---

## 1.2 DDIA mapping (2nd edition, 2026)

Chapter numbers and section titles are from the [O'Reilly table of contents](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/) for *Designing Data-Intensive Applications*, 2nd ed. (Kleppmann and Riccomini, February 2026). I used the published contents, not the full text, so how each idea is applied here is my reading, not a quote.

| Stage | DDIA principle | Chapter and section | How it shows up here |
|---|---|---|---|
| **Whole design** | Separate **systems of record** from **derived data** | Ch 1 "Systems of Record and Derived Data" | `events` + R2 blobs + git picks are the record. `refs`, `features`, `links`, vault, embeddings are derived and rebuildable |
| **Ingest** | Schemas and evolvable encodings; dataflow through databases and services | Ch 5 "Formats for Encoding Data", "Modes of Dataflow" | One Zod-typed envelope, `schema_version` on every event, old readers keep working |
| **Ingest** | Durable execution, idempotent retries | Ch 5 "Durable Execution and Workflows"; Ch 9 "Faults and Partial Failures" | Idempotency key `source+source_id+hash`; failures logged as events; GitHub Actions jobs can be re-run safely |
| **Raw log** | State, streams and **immutability**; event sourcing | Ch 12 "State, Streams, and Immutability"; Ch 3 "Event Sourcing and CQRS" | Append-only events. Corrections are new events with `parent_id`, never edits |
| **Raw log** | Log-based brokers, change data capture | Ch 12 "Log-Based Message Brokers", "Change Data Capture" | The nightly NDJSON export is a poor man's change log, and it is the later ClickHouse feed |
| **Filter** | Enforce constraints end to end; "trust, but verify" | Ch 13 "Aiming for Correctness", "Enforcing Constraints", "Trust, but Verify" | Filters are code with tests, not prompts. A nightly audit recounts rows against the log |
| **Filter** | Data, law and society; consent | Ch 1 "Data Systems, Law, and Society"; Ch 14 "Privacy and Use of Data" | Licence tiers and the X terms rules are columns, not tribal knowledge |
| **Enrich** | Batch processing, ETL, ML as a batch use case | Ch 11 "Extract–Transform–Load", "Machine Learning" | Enrichers are idempotent batch jobs over the log, versioned by model |
| **Organize** | Pick the data model to fit access patterns; schema-on-write | Ch 3 "Relational Versus Document Models", "Stars and Snowflakes" | Relational tables for refs/picks/links, `jsonb` only for variable features |
| **Correlate** | Graph-like models; vector embeddings; combining specialised tools by deriving data | Ch 3 "Graph-Like Data Models"; Ch 4 "Vector Embeddings"; Ch 13 "Combining Specialized Tools by Deriving Data" | `links` is a property-graph edge table; pgvector for similarity; the vault is another derived view of the same events |
| **Plot** | Column-oriented storage, materialised views; operational vs analytical | Ch 4 "Column-Oriented Storage", "Materialized Views and Data Cubes"; Ch 1 "Operational Versus Analytical Systems" | SQL views now; ClickHouse when analytics outgrow Postgres |
| **Feed loop** | Serving derived data; observing derived state | Ch 11 "Serving Derived Data"; Ch 13 "Observing Derived State" | Retrieval reads a derived index that can lag; the lag is monitored |
| **Feed loop** | **Feedback loops** and responsibility | Ch 14 "Feedback Loops" | The main risk of a generator trained on its own picks. Frozen eval set, a different critic model, a novelty floor |
| **Monitor** | Percentiles, reliability, operability | Ch 2 "Describing Performance", "Reliability and Fault Tolerance", "Maintainability" | p50/p95 for stage latency, not averages; every stage has a runbook line |
| **Monitor** | Event time vs processing time; unreliable clocks | Ch 12 "Reasoning About Time"; Ch 9 "Unreliable Clocks" | Freshness uses event timestamps; durations use monotonic clocks |
| **Storage choice** | LSM-trees vs B-trees; when to shard or replicate | Ch 4 "Comparing B-Trees and LSM-Trees"; Ch 6 "Replication"; Ch 7 "Pros and Cons of Sharding" | Explains the Postgres → ClickHouse switch (§2) and why sharding is not on the list |
| **Picks** | Transactions and lost updates | Ch 8 "Preventing Lost Updates" | A pick is one transactional insert of the pair, so no half-written preference |

---

## 2. Storage decision

### 2.1 Volumes (all **ESTIMATES**, built from the stage designs above)

| Data | Assumption | Rate | Year 1 |
|---|---|---|---|
| Events | ~50k rows/month, ~1.5 KB each | ~75 MB/month | ~0.9 GB |
| Structured refs + features | 2,000 refs/month × ~10 features | ~20 MB/month | ~0.25 GB |
| Vectors (`halfvec(768)` ≈ 1.5 KB) | 2,000 refs × 3 viewports + 200 clips × 20 frames ≈ 10k/month | ~15 MB/month plus index | ~0.4 GB |
| X text + metadata | 5,000 posts/month × ~2 KB | ~10 MB/month | ~0.12 GB |
| **Postgres total** | | **~120 MB/month** | **~1.6 GB** |
| Screenshots | 2,000 pages × 3 viewports × ~300 KB WebP | ~1.8 GB/month | ~22 GB |
| Video / keyframes | 200 clips × ~10 MB | ~2 GB/month | ~24 GB |
| **Blob total** | | **~4 GB/month** | **~46 GB** |

At ~120 MB/month the 500 MB Supabase free limit is hit in roughly **4 months**, sooner if crawling volume is higher. Blobs would blow through the 1 GB free storage in week one.

### 2.2 Pick per data type

| Data | Pick | Cost | Why this and not the others |
|---|---|---|---|
| **Events, refs, features, links, picks, X text** | **Supabase Postgres (free) → Pro at a trigger** | $0 → $25 | Already connected. One database does relational rows and vectors, so correlation needs no second system. Supabase's free plan: 500 MB database, 1 GB storage, projects pause after 1 week of inactivity; Pro is from $25/month with 8 GB disk, 100 GB file storage and **daily backups kept 7 days** ([pricing](https://supabase.com/pricing)) |
| **Embeddings** | **pgvector** inside the same Postgres | $0 | ~10k vectors a month is far inside what pgvector handles well. [`architecture.md`](architecture.md) notes ClickHouse vector search suits immutable data and needs the HNSW index in RAM, so it adds nothing at this size |
| **Screenshots, video, DOM snapshots, log exports** | **Cloudflare R2** | $0 for the first 10 GB, then $0.015/GB-month. ~46 GB in year 1 ≈ $0.5–$1/month | Zero egress fees, S3-compatible API ([R2 pricing](https://developers.cloudflare.com/r2/pricing/)). Keeps blobs out of Postgres so the Pro decision is independent of media volume. Supabase Storage is 1 GB on free; S3 would charge egress when workers and the critic read images |
| **Picks (backup copy)** | **Git** (`apps/worker/data/picks/*.jsonl`) | $0 | Irreplaceable and tiny. Survives a Supabase pause or mistake |
| **Analytics at scale, trading ticks** | **ClickHouse open source on the existing EC2**, later | $0 licence + EC2 you already have | Apache-2.0, built for append-heavy columnar data. See switch rule below |

### 2.3 When to switch

| Move | Trigger (first one that happens) |
|---|---|
| **Supabase Free → Pro ($25)** | DB over **350 MB**; or week 4 (before Avi's picks pile up, because free has no listed backups); or the first time a project pause breaks a nightly job; or the site depends on the data |
| **Add ClickHouse OSS on EC2** | `events` over **~5–10M rows**; or a dashboard query regularly takes over **~5 s** on Postgres; or private trading ticks start flowing. Load from the nightly NDJSON export. ESTIMATE on the row counts: Postgres with sensible indexes and monthly partitions handles this range, but I have not benchmarked this schema |
| **ClickHouse Cloud instead of EC2** | Only if running the server by hand becomes a time sink. Cloud's Basic tier is $25.30 per TB-month storage plus compute at $0.2181 per unit-hour ([pricing](https://clickhouse.com/pricing)), with a $300/30-day trial noted in [`architecture.md`](architecture.md). Not needed now |
| **Cold blobs to R2 Infrequent Access** | Screenshots older than 6 months ($0.01/GB-month, retrieval $0.01/GB) |
| **Sharding or multi-region** | Not on the horizon. DDIA Ch 7 is for you to know the cost, not to pay it |

**Pro vs free, plainly:** do not buy Pro on day one. Free is enough for weeks 1 to 3 as long as picks are mirrored to git. Buy it when the first trigger hits, because daily backups are the only real reason and they matter exactly when data stops being re-collectable.

---

## 3. X API

All figures are from X's official docs, read 28 Nov 2026: [pricing](https://docs.x.com/x-api/getting-started/pricing), [rate limits](https://docs.x.com/x-api/fundamentals/rate-limits), [Developer Policy](https://docs.x.com/developer-terms/policy), [Developer Agreement](https://docs.x.com/developer-terms/agreement).

### 3.1 Tiers and prices

**There are no fixed monthly tiers in the current docs.** The X API is **pay-per-use**: buy credits up front in the Developer Console, calls draw them down, no subscription or minimum. Third-party write-ups say new developers moved to this model on 7 Feb 2026 ([Crawlfeed](https://crawlfeed.dev/blog/x-twitter-api-pricing)). Whether older accounts still hold legacy Basic or Pro plans is **UNVERIFIED**; it does not matter for a new app.

| Item | Price |
|---|---|
| Posts: Read | **$0.005 per post returned** |
| User: Read, Following/Followers: Read, DM Event: Read | $0.010 per resource |
| List / Space / Community / Note: Read | $0.005 per resource |
| Like / Mute / Block: Read | $0.001 per resource |
| **Owned Reads** (your own bookmarks, likes, posts, mentions, lists, followers, via your own app) | **$0.001 per resource** |
| Counts: Recent / Counts: All | $0.005 / $0.010 per request |
| Post: Create | $0.015 per request ($0.20 with a URL). **We never post** |
| Cap | **3 million post reads per billing cycle** on pay-per-use; above that is Enterprise |
| Dedup | Same resource requested again in the same **UTC day** is charged once (a "soft guarantee") |
| Controls | Spending limit per billing cycle; auto-recharge; usage endpoint `GET /2/usage/tweets` |
| Incentives | **$20 free credits** on first card save plus first purchase, and a match of the first auto-recharge up to $50. Free xAI credits are 0% below $200 cumulative spend a cycle, then 10/15/20% at $200/$500/$1,000 |

### 3.2 What Avi needs

Design and knowledge streams are not real-time. A post about a motion trick is as useful in an hour as in a second. That makes this cheap.

- **Starting budget: $25/month = 5,000 post reads (~165/day).** Set the spending limit to $25. Enough for roughly 25 chosen accounts at ~6 posts/day, or a handful of saved search queries. **ESTIMATE**, tune after the first month's usage report.
- **Cheapest curation trick: bookmarks.** Avi bookmarks posts on his phone as he scrolls. The pipeline reads his bookmarks as an **Owned Read at $0.001 each**, five times cheaper than a normal post read, and every bookmark is a taste signal he chose himself. This needs his own authorisation of the app (OAuth user token with the bookmark scope); it is read-only. A thousand bookmarks costs $1.
- **Lists:** make one private X List per theme (motion, type, agent engineering). List reads are $0.005 per post, like any post, but keep the account set explicit and cheap to audit.
- **Raise the cap only with evidence:** if the monitor shows more than 30% of ingested X rows survive the filters and reach a pick or a vault note, raise it. If under 10% survive, lower it and tighten the queries.

**Bridge while the bank card is not working:** the X tool connected to this bot's session showed a budget of 1,000 reads per day when I used it (it printed "919 of 1000 today"). That is fine for hand-run research like this, but it is a session tool with its own limits, not a pipeline foundation.

### 3.3 Rate limits

Per 15 minutes unless noted ([rate limits](https://docs.x.com/x-api/fundamentals/rate-limits)):

| Endpoint | Per app | Per user | Notes |
|---|---|---|---|
| `GET /2/tweets/search/recent` | 450 | 300 | max 100 results per call, 512-char query |
| `GET /2/tweets/search/all` (full archive) | 300 (and 1/sec) | 1/sec | max 500 results, 1,024-char query |
| `GET /2/users/:id/tweets` | 10,000 | 900 | timeline |
| `GET /2/tweets` (batch lookup) | 3,500 | 5,000 | |
| `GET /2/tweets/search/stream` | 50 | – | 1 connection, 1,000 rules, up to 250 posts/sec |

At 5,000 posts a month the limits are irrelevant. The bound is money, not requests. **I recommend polling, not the filtered stream.** A stream delivers every match as it happens and I could not verify whether stream delivery is billed per post at $0.005; a broad rule could drain a prepaid balance fast. If you ever use it, set the spending limit first. **UNVERIFIED:** per-post billing for stream delivery.

### 3.4 Terms: what goes in the repo

From the [Developer Policy](https://docs.x.com/developer-terms/policy) and [Agreement](https://docs.x.com/developer-terms/agreement):

1. **Repo may hold IDs, not text.** You may distribute **Post IDs, DM IDs and User IDs** to third parties, up to 1,500,000 Post IDs per entity per 30 days. Distributing full X Content is restricted. The public repo therefore stores Post IDs and *derived* scores only. This matches the earlier decision. The policy text I read does not address derived scores explicitly. Keep them aggregate (a number per post, no per-user profiles) and treat that as a judgment call, not a clearance.
2. **Full text in the DB only,** and kept current. If you store X Content you must delete or modify it when it is deleted or modified on X, "as soon as reasonably possible, or within 24 hours after receiving a request." The docs list a Batch Compliance endpoint for this; I have not tested it. The monitor has a compliance check for it (§1.1 stage 9).
3. **No training on X Content.** The Agreement bars using "the X API or X Content to fine-tune or train a foundation or frontier model" (clause (k)). Whether Qwen 3.5 9B or Granite 4.2 8B count as a "foundation model" for a LoRA is not defined in the text I read. **Treat it as banned.** Practical rule: X data is for retrieval, critic *inputs*, and numeric features, never for SFT/DPO training sets. This also flags the **Granite trading plan**: fine-tuning Granite on X post text would hit the same clause. Using X posts as numeric features fed to a model, without training on the text, is a different thing, but get a clear read on it before spending GPU hours. **Open question for Avi.**
4. **Scraping is separate.** X's Terms of Service prohibit crawling or scraping X without consent (as quoted by [ChatterAPI](https://chatterapi.com/blog/why-ai-cant-read-reddit-and-x); I did not re-read the ToS page). The crawler therefore never touches x.com. X data comes only through the API.
5. **No writes.** Never post, like, repost, DM or follow. Reads only. Keep the app's OAuth scopes read-only.
6. **No off-X matching:** do not link X handles to a person's off-X identity without their consent.
7. **X media:** treat tweet videos and images as X Content. Download transiently to compute features (keyframes, motion energy, palette), keep only the derived numbers and the post ID, keep any cached media private in R2, and delete on the compliance sweep.

---

## 4. BUY LIST

One pick per job. Costs are monthly. "Credits you have" means money already spent.

| Job | Pick | Paid / OSS | Monthly cost | Why it is the best | What it replaces |
|---|---|---|---|---|---|
| **X data** | **X API pay-per-use**, $25 spending limit, bookmarks first | **Paid** | **$25** (first month offset by up to $20 free credits) | The only legitimate way to read X at volume. Pay-per-use means you pay for what the pipeline reads, no idle subscription ([pricing](https://docs.x.com/x-api/getting-started/pricing)) | Scraping (barred by X ToS); fixed monthly tiers (not in the current docs) |
| **Database + vectors** | **Supabase Postgres + pgvector** | **Free now, Paid Pro later** | **$0 now → $25** at the §2.3 trigger | One system for events, relations and vectors; already connected; Pro buys backups. Not a second DB until the numbers say so | Neon (free 1 GB, would mean a second vendor), Pinecone-style vector DBs, ClickHouse for now |
| **Blobs (screenshots, video, log exports)** | **Cloudflare R2** | Paid, near zero | **~$0–$1** (10 GB free, $0.015/GB after) | Zero egress, S3 API, decouples media from the Pro decision ([pricing](https://developers.cloudflare.com/r2/pricing/)) | Supabase Storage (1 GB free), S3 (egress fees) |
| **Analytics DB** | **ClickHouse OSS on existing EC2**, deferred | OSS (Apache-2.0, [51.2k stars](https://github.com/ClickHouse/ClickHouse)) | **$0 now.** EC2 already paid; instance size may need a bump (**UNVERIFIED** cost) | Right tool for append-heavy analytics, and Avi already asked for it. Waits for a trigger | ClickHouse Cloud, a second Postgres |
| **Orchestration / scheduling** | **GitHub Actions cron** (standard runners are free in public repos, [billing docs](https://docs.github.com/en/billing/concepts/product-billing/github-actions)) | OSS-ish, free | **$0** | Already in the repo, runs Playwright, logs in git, jobs are idempotent so re-runs are safe. For GPU jobs, **Modal** (Starter is $0 plus compute with $30/month free credit, [pricing](https://modal.com/pricing)), paid from credits you have | Inngest (free tier 50k executions, Pro from $99, [pricing](https://www.inngest.com/pricing)), Trigger.dev (free $5 credit, [pricing](https://trigger.dev/pricing)), Temporal ([24.7k stars](https://github.com/temporalio/temporal), you would host it). None earns its place until a job needs durable multi-day state |
| **LLM / agent observability** | **Langfuse Cloud Hobby** | Free (OSS core, [38k stars](https://github.com/langfuse/langfuse)) | **$0** (50k units/month, 30-day data, [pricing](https://langfuse.com/pricing)) | Traces, token cost and eval scores in one place. Langfuse joined ClickHouse, which fits the later stack. Core is $29 if you outgrow it | PostHog AI observability (PostHog stays out until the site needs product analytics), Helicone-style proxies |
| **Evals** | **promptfoo** | OSS (MIT, [27.8k stars](https://github.com/promptfoo/promptfoo)) | **$0** | Runs in CI against the frozen brief set; assertion-based, works with any model | Hand-rolled scripts, paid eval SaaS |
| **Crawling** | **Crawlee `PlaywrightCrawler`** (Playwright underneath) | OSS (Apache-2.0, [26.6k stars](https://github.com/apify/crawlee); Playwright [101k stars](https://github.com/microsoft/playwright)) | **$0** | Gives a request queue, dedupe, retries and sessions on top of Playwright, which maps straight to the idempotent-ingest rule. TypeScript, same language as the trunk | Firecrawl (AGPL-3.0, hosted from $16/month for 5,000 pages, [pricing](https://www.firecrawl.dev/pricing); you do not need a rented crawler for ~2,000 pages a month) |
| **Video frames** | **ffmpeg + PySceneDetect** | OSS ([PySceneDetect](https://github.com/Breakthrough/PySceneDetect), BSD-3-Clause, 5.7k stars; ffmpeg runs as a subprocess) | **$0** | Standard, scriptable, no service. Scene cuts plus a frame-difference energy curve is all the motion signal we need | Paid video-analysis APIs |
| **Image embeddings** | **SigLIP 2 base** | OSS (Apache-2.0, [HF card](https://huggingface.co/google/siglip2-base-patch16-224), 1.2M downloads) | **$0** on CPU/EC2; GPU bursts on Modal credits | Image and text in one space; permissive licence. Avoided `jina-clip-v2`: it is **CC-BY-NC-4.0**, so it fails the commercial rule | Embedding APIs priced per call |
| **Text embeddings** | **Qwen3-Embedding-0.6B** | OSS (Apache-2.0, [HF card](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B), 6.4M downloads) | **$0** | Small, strong, and the same family as the critic and generator candidates | OpenAI embeddings billed per token |
| **Dashboards** | **`/ops` page** (Next.js + Recharts over SQL views) | OSS | **$0** | No new tool, and the page is a showcase item | Grafana, Metabase (until ClickHouse arrives) |
| **Critic / generator model calls** | **Credits you already have** (DeepSeek, Claude, OpenAI APIs); Qwen on Modal credits for the bake-off | Paid already | **$0 new** | Critic must be a different model from the generator. Existing credits cover it. Track spend in Langfuse | New API accounts |
| **Agent token efficiency** | **Ponytail + RTK** (§5) | OSS | **$0** | Fewer tokens per task, and no infrastructure | Longer prompts |

**Total**

| Phase | Items | Monthly |
|---|---|---|
| **Weeks 1–3 (now)** | X API $25 (once the card works; $0 until then) + R2 ~$1 | **≈ $26** |
| **After the Supabase trigger** | + Supabase Pro $25 | **≈ $51** |
| **Not in the budget** | ClickHouse OSS (existing EC2), Modal GPU (credits), Langfuse/promptfoo/Crawlee/ffmpeg ($0) | $0 new |

The X number is a spending limit, not a forecast; it cannot exceed $25 a cycle unless Avi raises it. The R2 number is an ESTIMATE from §2.1.

---

## 5. Ponytail, and the best OSS for agent token efficiency

### 5.1 The Ponytail finding

**Found: [`DietrichGebert/ponytail`](https://github.com/DietrichGebert/ponytail).** MIT licence, 200,867 stars on 28 Nov 2026, created 12 Jun 2026, latest release v5.3.3 (29 Oct 2026). The repo's own line: "Makes your AI agent think like the laziest senior dev in the room. The best code is the code you never wrote."

What it is and is not:

- **It is a skill / rules file** (`skills/ponytail/SKILL.md`; a compact `AGENTS.md` version for agents that read a rules file) that makes the agent climb a "ladder" before writing code: does this need to exist, is it already in the codebase, does the standard library or the platform already do it, is an installed dependency enough, can it be one line. Code only after that. It says it never trims security, validation, error handling or accessibility. Install paths exist for Claude Code, Codex, Cursor, Copilot CLI, Gemini and others ([README](https://github.com/DietrichGebert/ponytail/)).
- **It is not a compressor.** That is why it matches "making code more efficient" but not "compressible." Lower token use is a side effect of writing less code ([Medium write-up](https://medium.com/@tarunbehera032/ponytail-the-skill-that-makes-claude-code-write-less-code-9c2218642932)).
- **Its numbers are self-reported.** The README claims 53% less code, 41% less time, 26% lower cost and 45% fewer tokens on 39 tasks, 5 runs each. An earlier single-shot benchmark was criticised for a chatty baseline, and the release notes for v4.12.0 replaced it with an agentic benchmark (54% less code, 22% fewer tokens, 20% lower cost). Treat any figure as the maintainer's, not independent.
- **X confirms the buzz, not the proof.** Posts on X from September and October show it trending ([@bruceradley](https://x.com/bruceradley/status/2111135965171396974), [@kunal_twts](https://x.com/kunal_twts/status/2109863297705234812), [@DegenOfWallSt](https://x.com/DegenOfWallSt/status/2106159005068325369)). Star counts measure attention, not quality.

**Closest candidates if this was not the one** (all found by GitHub search for "ponytail"):

| Repo | Stars | What it is |
|---|---|---|
| [`ilindaniel/ponytail-lite`](https://github.com/ilindaniel/ponytail-lite) | 258 | Ponytail's idea as a single `AGENTS.md` file |
| [`oratelecom/tokenwar`](https://github.com/oratelecom/tokenwar) | 74 | A six-tool token-saving stack (caveman, RTK, context-mode, claude-mem, ponytail, pxpipe) |
| [`AbdullahHameedKhan/karpathy-ponytail-skills`](https://github.com/AbdullahHameedKhan/karpathy-ponytail-skills) | 72 | Karpathy-style coding guidelines merged with the ladder |

If Avi meant a tool that **compresses** what the agent reads, the matching ones are RTK, Headroom and Caveman below.

### 5.2 Twelve repos (stars, licence and push dates from the GitHub API on 28 Nov 2026)

| # | Repo | Stars | Licence | One-line use |
|---|---|---|---|---|
| 1 | [`DietrichGebert/ponytail`](https://github.com/DietrichGebert/ponytail) | 200,867 | MIT | Rules file so the agent writes less code (reduces output and review tokens) |
| 2 | [`JuliusBrussee/caveman`](https://github.com/JuliusBrussee/caveman) | 123,549 | Apache-2.0 | Skill plus local proxy for shorter agent replies and smaller tool output, with originals recoverable |
| 3 | [`rtk-ai/rtk`](https://github.com/rtk-ai/rtk) | 88,136 | Apache-2.0 | Rust CLI proxy that shrinks common dev-command output before it reaches the model (claims 60–90%) |
| 4 | [`headroomlabs-ai/headroom`](https://github.com/headroomlabs-ai/headroom) | 81,091 | Apache-2.0 | Compresses tool outputs, logs, files and RAG chunks before the LLM, with cached originals |
| 5 | [`mksglu/context-mode`](https://github.com/mksglu/context-mode) | 34,567 | Custom ("Other"; read it first) | Keeps tool output out of the context window, searchable via SQLite FTS5 |
| 6 | [`tirth8205/code-review-graph`](https://github.com/tirth8205/code-review-graph) | 32,972 | MIT | Local code graph over MCP so agents read only the relevant files |
| 7 | [`oraios/serena`](https://github.com/oraios/serena) | 31,790 | Custom ("Other") | Language-server-backed semantic retrieval and editing over MCP: symbols, not whole files |
| 8 | [`yamadashy/repomix`](https://github.com/yamadashy/repomix) | 29,494 | MIT | Packs a repo into one AI-friendly file; `--compress` uses Tree-sitter to keep signatures and drop bodies |
| 9 | [`Aider-AI/aider`](https://github.com/Aider-AI/aider) (repo map) | 50,298 | Apache-2.0 | Its [repo map](https://aider.chat/docs/repomap.html) ranks files on a dependency graph and fits the best part into a token budget (default 1k). Last push 22 May 2026, so treat as a reference design |
| 10 | [`ast-grep/ast-grep`](https://github.com/ast-grep/ast-grep) | 16,760 | MIT | Structural search and rewrite, so an agent edits by pattern instead of reading and re-emitting files |
| 11 | [`zilliztech/claude-context`](https://github.com/zilliztech/claude-context) | 12,743 | MIT | Semantic code search MCP. Needs a vector store and embeddings, so it adds a service |
| 12 | [`microsoft/LLMLingua`](https://github.com/microsoft/LLMLingua) | 6,882 | MIT | Research-grade prompt compression (up to 20x per the README). Best for long RAG context, not code |

Also checked, not in the twelve: [`coderamp-labs/gitingest`](https://github.com/coderamp-labs/gitingest) (16,196, MIT: turn a repo URL into a prompt) and [`mufeedvh/code2prompt`](https://github.com/mufeedvh/code2prompt) (7,772, MIT: repo to prompt with token counting).

**What I would adopt, given the "functional over full" rule:** only #1 and #3 now. Ponytail costs one file and no infra. RTK is one binary that shrinks shell output, the largest recurring token sink in agent loops. Add repomix for one-off packs when briefing a fresh agent. Leave the MCP code-graph tools (#5–7, 11) until a repo is big enough that agents visibly waste reads, and then pick **one**, not four. The claims on #2–7 are each project's own; measure on your repo with Langfuse before keeping any of them.

---

## 6. Build order

### Week 1: capture and raw log, no money

**First step, under 1 hour:** in `apps/worker/`, write one Crawlee script that takes **10 seed URLs**, captures 3 viewports each, saves WebP files to a local `raw/` folder under content-hash names, and appends 10 `ref.ingested` lines (with `license_tier`, `content_hash`, `blob_key`) to a local NDJSON file. No database yet, no X. Done when the NDJSON validates against the Zod envelope and re-running the script adds **zero** new lines (idempotency).

Then, in order:
1. Add the new event kinds to `packages/schema` (about 1 hour).
2. Create the R2 bucket and the Supabase `events` and `refs` tables; point the script at them.
3. Filter v0: exact hash dedupe, blank/404 detection, licence tier from a `sources.yaml`.
4. Playwright DOM extraction: colour, type scale, layout, CSS motion durations.
5. Nightly GitHub Actions cron, 200 URLs. Mirror picks to git.

**Done when:** 200 refs sit in Postgres with features, and a rerun adds nothing.

### Week 2: more sources and correlation

1. **X** once the card works: create the app with read-only scopes, buy credits with a $25 spending limit, read bookmarks first, then a few saved queries. Add the compliance sweep. If the card is still down, skip it and move the HF and video work up.
2. HF: filtered samples of [`ronantakizawa/webui`](https://huggingface.co/datasets/ronantakizawa/webui) and [WebSight](https://huggingface.co/datasets/HuggingFaceM4/WebSight) (see [`slm-design-loop.md`](slm-design-loop.md) §6.1 for the licence cautions).
3. Video: ffmpeg keyframes + PySceneDetect on Avi's own clips and licence-clean Lottie/Rive files.
4. SigLIP 2 and Qwen3-Embedding jobs into pgvector; `links` builder; `vault/` builder.
5. Retrieval: brief → top-k features + novelty distance.

**Done when:** a brief returns 5 references with explainable features, and the vault graph shows clusters.

### Week 3: close the loop and watch it

1. `picks` capture on the review page, plus the pair export.
2. Canary set of 30 screenshots; weekly critic-drift job.
3. `/ops` page; Langfuse traces on every model call; promptfoo eval of the frozen briefs in CI.
4. Run the 1-hour bake-off from [`slm-design-loop.md`](slm-design-loop.md) §5, now with retrieval feeding the generator.
5. Decision gate: Supabase Pro? ClickHouse? Raise the X cap? Decide from the monitor's numbers, not from this file.

**Done when:** one loop round runs end to end on the pipeline's data and the monitor shows a score, a novelty number, a drift number and the spend.

---

## 7. What I did not verify

1. **Stream billing:** whether the filtered stream bills $0.005 per delivered post (§3.3).
2. **Legacy X tiers:** whether older accounts still have Basic or Pro plans.
3. **Training clause scope:** whether a LoRA on Qwen 3.5 9B or a fine-tune of Granite 4.2 8B counts as a "foundation or frontier model" under clause (k). I am treating it as banned.
4. **EC2 cost** for a ClickHouse-sized instance. Not looked up.
5. **GitHub Actions limits** beyond "free on standard runners in public repos." Check job time limits before putting a long crawl in one job.
6. **Row-count switch points** (5–10M events, 5 s queries) and the 0.85 drift threshold are my estimates.
7. **DDIA chapter mapping** is from the published table of contents, not the full text.
8. **Tool claims** for #2–7 in §5.2 (percent savings) are the projects' own and not independently measured.

## 8. Sources

- X API: [pay-per-use pricing](https://docs.x.com/x-api/getting-started/pricing), [rate limits](https://docs.x.com/x-api/fundamentals/rate-limits), [Developer Policy](https://docs.x.com/developer-terms/policy), [Developer Agreement](https://docs.x.com/developer-terms/agreement); third-party: [Crawlfeed](https://crawlfeed.dev/blog/x-twitter-api-pricing), [KairoPost](https://kairopost.com/blog/x-api-pricing), [ChatterAPI](https://chatterapi.com/blog/why-ai-cant-read-reddit-and-x)
- DDIA: [O'Reilly, 2nd edition](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/)
- Pricing pages: [Supabase](https://supabase.com/pricing), [Cloudflare R2](https://developers.cloudflare.com/r2/pricing/), [ClickHouse](https://clickhouse.com/pricing), [Modal](https://modal.com/pricing), [Inngest](https://www.inngest.com/pricing), [Trigger.dev](https://trigger.dev/pricing), [Langfuse](https://langfuse.com/pricing), [PostHog](https://posthog.com/pricing), [Firecrawl](https://www.firecrawl.dev/pricing), [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
- Models: [SigLIP 2 base](https://huggingface.co/google/siglip2-base-patch16-224), [Qwen3-Embedding-0.6B](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B), [jina-clip-v2](https://huggingface.co/jinaai/jina-clip-v2) (rejected, CC-BY-NC-4.0)
- Repos and stars: GitHub API, 28 Nov 2026, for every repo linked in §4 and §5
- Internal: [`PRINCIPLES.md`](../../PRINCIPLES.md), [`DESIGN_RULES.md`](../DESIGN_RULES.md), [`slm-design-loop.md`](slm-design-loop.md), [`architecture.md`](architecture.md), [`generative-system.md`](generative-system.md), [`agent-playbook.md`](agent-playbook.md), [`ai-slop-blacklist.md`](ai-slop-blacklist.md)
