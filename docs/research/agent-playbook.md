---
title: Agent playbook
date: 2026-11-28
summary: Who briefs whom, what the public prices were that day, and the language call. Applied decision: TypeScript with Effect, Python only at a future ML edge, no Scala, no unsupervised overnight loop, only Avi merges.
status: reference
---

# WithAvi agent playbook: who does what, how to brief them, tools, language

**Date:** Saturday 28 Nov 2026 (America/Chicago)
**For:** Avinash "Avi" Sri-kumeran, solo student, repo `AviSrikumeran/withavi`
**Scope:** agent strengths and briefing (Claude Code, Codex, Cursor, Grok), a multi-agent operating model, a tool-and-cost inventory, a language recommendation for the pipeline, and a draft of repo operating principles.
**Related:** [architecture.md](architecture.md), [generative-system.md](generative-system.md), [DESIGN_RULES.md](../DESIGN_RULES.md). This playbook does not replace those. It is the operating layer on top of them.

## How this was researched

- **X first.** Public `x` search (`search_posts_all`) and profile lookups. Engagement is judged from `public_metrics` (likes, bookmarks, impressions) as read on the evening of 28 Nov 2026, America/Chicago, not from the query. Numbers below are from that snapshot.
- **Then the web, to verify.** Official pricing and docs, GitHub repos, and primary interviews. Every URL was fetched or confirmed. Claims I could not confirm are marked **unverified**.
- **Honest read of X:** high-engagement posts are often product listicles or second-hand recaps of talks. I used them as a popularity signal and quoted a practitioner only when I could also check a primary source (their own post, official docs, or a transcript). Low-engagement but specific practitioner notes are labeled as such.
- **Handle correction:** Lauren Tan's X handle is [@poteto](https://x.com/poteto) (343,661 followers; bio: "Grok @Bot at @SpaceXSI"). It is not `@potetotes`.
- I also loaded the installed `poteto-mode` skill in this environment and summarized it. I did not re-read every leaf `principle-*` skill this session.

## The short answers

1. **Avi's Codex vs Claude split is directionally right, and too sharp if treated as a law.** Claude (especially in Claude Code) is consistently described as having better taste and being stronger at frontend and at landing a finished, opinionated solution. Codex is widely described as cheaper and faster per unit of iteration, which makes it better for volume, retries, and "scratch it together." Token counts do **not** always favor Codex. Some public tests show Claude finishing a UI task in fewer tokens because it reworks less. The useful rule is: Codex (or a cheap Grok/Cursor cloud agent) explores; Claude nails and checks the final.
2. **Prompting is secondary to loops, verification, and a short `AGENTS.md`.** Boris Cherny, Lauren Tan, Karpathy, and OpenAI's own harness post all say the same thing in different words: stop rewriting the prompt, and start giving the agent a way to check its work, a map of the repo, and a cycle with a stop.
3. **Operating model:** Grok Bot or Cursor is the coordinator. Claude plans and does design QA. Codex (and cheap cloud agents) generate variants and do repetitive implementation. A different model than the generator acts as critic against [DESIGN_RULES.md](../DESIGN_RULES.md). Avi is the only merger. Cap parallel variants at 3 to 5.
4. **Do not guess Avi's bills.** In 2026, Cursor, Grok, and X are sold together as [The X Subscription](https://x.ai/pricing). Claude and ChatGPT/Codex are still separate. Typical public list prices are below. Avi should confirm what he actually pays.
5. **Language:** TypeScript plus Effect-TS in the monorepo. Keep Python at the ML edges (Granite, LoRAs). Do not start the pipeline in Scala. Boris himself said you will probably never use Scala day to day; the Red Book is for thinking in types, which Effect-TS can carry in this repo.

---

## 1. Avi's belief, tested

> "Codex is more token-efficient, better for repetitive trial-and-error and scratching things together. Claude is more efficient at nailing the one final thing."

**Verdict: confirm the role split, refine the token-efficiency claim, refute any idea that one agent should do everything.**

### What holds up

Practitioners in 2026 keep repeating a quality-versus-iteration split, not a single winner.

- [@roccoloconte](https://x.com/roccoloconte/status/2025490979759808524) (22 Feb 2026; 1 like, 234 impressions, so treat as a weak but on-point note, not a consensus): "Claude Code is still the better product, its models have better taste and are stronger at frontend development. However, Codex is far more token-efficient, which makes it faster and cheaper. So I switched to Codex."
- [@wustep](https://x.com/wustep/status/2076859309359866161) (14 Jul 2026; 5 likes, 1 bookmark, a careful personal writeup rather than a viral thread): Opus still had "Great UI/UX taste"; the then-leading Anthropic model produced the best work and was "absurdly expensive"; a cheaper model was more price-efficient; "the agent tools have converged." His practical advice was to stick to one or two models and tweak effort, rather than constantly swapping tools.
- An independent Oct 2026 measurement by TokenSave, [Claude Code vs Codex: Startup Tokens, MCP Tools and the Same Task](https://tokensave.app/data/claude-code-vs-codex-tokens) (Claude Code 2.1.295 on Opus 5.5 vs Codex CLI 0.162 on gpt-6-luna, 5 runs of a browser brick-breaker, CC BY 4.0): Codex used fewer input tokens on most runs (roughly 48k to 71k versus Claude's 78k to 124k) and finished faster, but Claude's games were much more complete (about 420 to 527 lines versus Codex's 29 to 117). Fewer tokens was not a better product.
- TruPath Labs' n=1 case study, [Same Task, Three Harnesses](https://trupathventures.net/labs/research/cross-harness-cv-benchmark): on a CV pipeline task, Cursor used the fewest tokens (about 59k), Codex about 86k, Claude Code about 90k. Claude Code had the best brief-fidelity and the fewest operator interventions. All three shipped a working artifact. The authors warn not to generalize from one task.

### What does not hold as a law

Token efficiency is harness-specific and task-specific. A widely circulated 2026 comparison (developer @iannuttall, discussed by [Builder.io / atcyrus summaries](https://www.futureproofing.dev/resources/ai-native-team/claude-code-vs-cursor-token-efficiency-2026) and [AITerm](https://aiterm.app/blog/ai-coding-agents-compared/)) had Claude Code on Opus finish a Next.js + Tailwind + shadcn task in 33k tokens, Cursor Agent on GPT-5 in 188k, and Codex on GPT-5 fail to finish at 102k. That is one run, mixed models, and the opposite of "Codex always uses fewer tokens." The mechanism, when Cursor loses, is usually that it front-loads editor context; when Claude wins on tokens, it is often because it gets the task right with less retry.

I also saw a mid-engagement "500+ developer Reddit survey" post claiming 65% prefer Codex for daily coding while 67% rate Claude's output cleaner in blind review ([@ba_niu80557](https://x.com/ba_niu80557/status/2052222048517443651)). I could not find the underlying survey. Treat that statistic as **unverified**, and possibly engagement bait.

**Refined rule for WithAvi:** use Codex (and cheap Grok or Cursor cloud agents) for volume, retries, scaffolding, and design-branch exploration. Use Claude Code for architecture, frontend and visual taste, and the pass that has to be right. Do not pick one forever. In 2026 the serious practitioners use both, with a coordinator in Cursor or Grok Bot.

---

## 2. Agent strengths as of late 2026

These are role strengths, not a leaderboard. Models and plan names move every few months. Re-check before a long paid loop.

| Agent | Best at, for this repo | Weaker at | Cost / token character | Notes |
| --- | --- | --- | --- | --- |
| **Claude Code** (Opus / Fable on a Claude Pro+ plan) | Frontend and visual taste; one-shot architecture; long, opinionated refactors; design QA against a rulebook; using a browser to verify UI | Raw cost on long exploratory loops; can over-build if the brief is vague | Often higher dollars per hour; sometimes *fewer* tokens when it finishes cleanly | Claude Code itself starts on the [Pro plan](https://claude.com/pricing), not Free. Boris's own rule: give it a way to verify, and quality jumps. |
| **OpenAI Codex** (in ChatGPT Plus/Pro, CLI, or IDE) | Repetitive implementation, trial-and-error, scaffolding, many cheap variants, mechanical edits, "scratch it together" | Landing distinctive UI on the first try; thin outputs if you accept the first draft | Usually cheaper and faster per iteration on mid-tier models (Luna / Sol). Plus is officially "a few focused coding sessions each week." | Official prompting shape is Goal, Context, Constraints, Done when. Keep `AGENTS.md` short. |
| **Cursor** (local agent + cloud agents) | Orchestration: the repo, the editor, cloud agents, Bugbot review, pstack playbooks, parallel worktrees | Plus-tier Cursor in The X Subscription is Grok-only; third-party models (Claude, GPT) are billed at API list price from Premium up | Cloud agents start at Premium ($30/mo list). Swarms are where the bill spikes, per [@poteto](https://x.com/poteto/status/2110498629307990461) | Lauren Tan's own workflow: one local coordinator, cloud subagents, `/poteto-mode`. |
| **Grok / Grok Bot** | Research on X, first and last mile, monitoring, routines, outer-loop "what should we work on," cheap swarms for fuzzing and variants | Not the default for a final visual design pass | Included in The X Subscription AI pool (shared with Cursor). Plus is Grok models only | [@poteto](https://x.com/poteto/status/2107510472601985336) (1,538 likes, 1,436 bookmarks): Grok Bot is best at the first mile (decide the work) and the last mile (ship and watch). |

**Grok's job in this system is not to replace Claude or Codex.** It is the coordinator and researcher Avi already has, plus a cheap explorer for branches.

---

## 3. How to brief them (and what not to do)

### 3.1 Lauren Tan / pstack, loaded and checked on X

Handle: [@poteto](https://x.com/poteto). Installed here as `poteto-mode` plus the `principle-*` skills. Her 10-second tutorial, [15 Oct 2026](https://x.com/poteto/status/2110757066709356851) (4,946 likes, 5,661 bookmarks): run `/setup-pstack` and pick a budget, put `/poteto-mode` in front of any prompt you want done rigorously, and ask `/poteto-help` when unsure.

Ideas from her posts and from the skill, that WithAvi should actually use:

- **"You can only prompt what you can imagine."** If the brief is fuzzy, use `/reframe` and `/sharpen`, then `/in-your-own-words` so the agent restates the goal before it codes. Source: [24 Nov 2026](https://x.com/poteto/status/2125029185379008573) (5,116 likes, 4,585 bookmarks) and [13 Oct 2026](https://x.com/poteto/status/2110047236369547621) (2,349 likes).
- **Correct the environment, not the agent, when the same mistake repeats.** `/correct` should turn a recurring miss into types, lints, or architecture, not another paragraph of instructions. [4 Oct 2026](https://x.com/poteto/status/2106542593656111276) (4,440 likes, 5,190 bookmarks). She is explicit that "lint rules, strong types, good API design are superior to comments, agents.md, rules, skills" ([14 Oct 2026](https://x.com/poteto/status/2110498629307990461)).
- **A low-trust loop wastes tokens.** Build a verification skill and a feature map of the site so the agent can drive the UI like a user; refresh that map on a schedule. [30 Jul 2026](https://x.com/poteto/status/2082874054483255805) (1,526 likes, 2,601 bookmarks) and [8 Jun 2026](https://x.com/poteto/status/2063815573361111470) (80 likes, 61 bookmarks): "if you don't apply engineering taste, the slop really compounds."
- **Use Claude-class models as managers of other models** if you like them that way ([28 May 2026](https://x.com/poteto/status/2059793670359204225)). Use cheaper swarms for fuzzing, not for the final design.
- **Avi already has this stack installed.** For WithAvi work in Cursor or Grok Bot, the default should be `/poteto-mode`, with `/architect` before new surfaces, `/unslop` on copy, and the verification skill pointed at the live preview.

pstack principles that matter most here, from the loaded `poteto-mode` skill (names only; I did not re-open every leaf this session): Foundational Thinking, Subtract Before You Add, Build the Lever, Type System Discipline, Prove It Works, Encode Lessons in Structure, Guard the Context Window, Never Block on the Human, Sequence Work into Verifiable Units, Experience First.

### 3.2 Boris Cherny, with a gentle book correction

Boris Cherny ([@bcherny](https://x.com/bcherny), 646,843 followers, bio: "Claude @anthropicai") created Claude Code and is still with Anthropic as of these 2026 posts. He **wrote** *Programming TypeScript* (O'Reilly, 2019), [here](https://www.oreilly.com/library/view/programming-typescript/9781492037644/). He did **not** write *Functional Programming in Scala*.

That book, often called the Red Book, is by Paul Chiusano and Rúnar Bjarnason ([Manning](https://www.manning.com/books/functional-programming-in-scala)). Avi's memory is close, and the attribution of authorship is the part to correct. In a 15 Dec 2025 interview with Ryan Peterman, Boris said:

> "The one technical book I would recommend to everyone that has had the greatest impact on me as an engineer is called Functional Programming in Scala. You're probably never going to use Scala day-to-day, but the way it teaches you to think about coding problems is a change from the way most people code." He added that after Scala he moved to TypeScript, and that "now I think in types when I code. The thing that matters in your code the most is the type signatures... The bigger lesson is just thinking in types." At Anthropic he "mostly write[s] TypeScript and Python." Source: [Boris Cherny (Creator of Claude Code) On How His Career Grew](https://www.developing.dev/p/boris-cherny-creator-of-claude-code), 00:15:52 to 00:17:00.

So the Scala book is worth studying as a way of thinking. It is not an argument for writing the WithAvi pipeline in Scala.

His briefing and loop advice, from his own posts:

- **Give the agent a way to verify.** "Probably the most important thing to get great results out of Claude Code — give Claude a way to verify its work. If Claude has that feedback loop, it will 2-3x the quality of the final result." He has Claude open a browser, test the UI, and iterate until the UX feels right. [2 Jan 2026](https://x.com/bcherny/status/2007179861115511237) (3,652 likes, 2,479 bookmarks, 577,135 impressions). This is the single highest-leverage prompt habit for a design-heavy site.
- **Turn inner-loop work into slash commands and check them into git** (`.claude/commands/`), so neither you nor the agent re-types the same ritual. [Same thread, tweet 7](https://x.com/bcherny/status/2007179847949500714) (1,434 likes, 676 bookmarks).
- **Use `/loop` and `/schedule` for recurring work**, hooks to keep going when a turn ends, and a stop hook or a second agent to verify long jobs. [30 Mar 2026](https://x.com/bcherny/status/2038454341884154269) (1,593 likes, 1,533 bookmarks) and [11 Feb 2026](https://x.com/bcherny/status/2021701059253874861).
- **Be specific, then stop padding the system prompt.** He has talked about cutting a large fraction of Claude Code's own system prompt (recapped by others; the "80%" figure in low-engagement recap posts is **unverified** as an exact number). The durable point is: a short, sharp brief plus a verifier beats a long sermon.
- His own porting prompt is a good "don't stop" template: compile, pass the original tests, profile against the baseline, "dont stop until you have conclusively proven that the new impl is [better]." [9 Apr 2026](https://x.com/bcherny/status/2042352725481177315) (195 likes, 113 bookmarks).

### 3.3 Official frontend and Codex guidance

**Anthropic frontend-design skill** (install in Claude Code: `/plugin install frontend-design@claude-plugins-official`). Primary text: [skills/frontend-design/SKILL.md](https://github.com/anthropics/skills/blob/HEAD/skills/frontend-design/SKILL.md). For a greenfield UI it tells the model to act as a design lead, pick a bold and specific aesthetic, avoid generic typography and motion, and not fall back to Inter, purple-blue gradients, or "one word in the headline in a different color." For WithAvi, this skill is a complement, not a replacement. The house law is still [DESIGN_RULES.md](../DESIGN_RULES.md). Brief Claude with: "Load [DESIGN_RULES.md](../DESIGN_RULES.md) first. The frontend-design skill is only for craft. If a skill default conflicts with the rulebook, the rulebook wins."

**OpenAI Codex.** Official shape, from [Best practices](https://learn.chatgpt.com/guides/best-practices) and the [Codex Prompting Guide](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide):

- Every task brief has **Goal, Context, Constraints, Done when**.
- `AGENTS.md` is a short map, not a novel. OpenAI's own team found that a 1,000-page instruction file crowds out context and rots. See [Harness engineering](https://openai.com/index/harness-engineering/) (11 Feb 2026) and the writeup already in [architecture.md](architecture.md).
- When Codex repeats a mistake, update `AGENTS.md` (or, better, a lint or type) instead of restating the rule in chat.
- Prefer a cheaper model (Luna) for routine work; raise reasoning effort only when the task is long or subtle.

### 3.4 Karpathy and AI Engineer talks

Karpathy's [autoresearch](https://github.com/karpathy/autoresearch) is the recipe already chosen in [architecture.md](architecture.md): the human iterates on the prompt, the agent iterates on the code, a fixed objective and budget decide whether a change stays, and a judge the agent cannot edit does the scoring. His own posts: the packaged repo, [7 Mar 2026](https://x.com/karpathy/status/2030371219518931079); it is "a recipe/idea — give it to your agent and apply to what you care about," [9 Mar 2026](https://x.com/karpathy/status/2031137476438548874) (2,546 likes, 2,174 bookmarks). He also said he dislikes fully headless ralph-style loops because he wants to see and supervise the work ([11 Mar 2026](https://x.com/karpathy/status/2031626487401771219), 199 likes). For WithAvi that means: the design loop may run on a schedule, but merges and taste calls stay human.

AI Engineer World's Fair 2026 had a Context Engineering track. Official talk pages include [Context Engineering in 2026: Compaction, Memory & Cost](https://ai.engineer/talks/WP3hjUXd918-context-engineering-in-2026-compaction-memory-cost) and [Why Bigger Context Windows Won't Save Your Agent](https://ai.engineer/talks/DrfyORO8RqA-why-bigger-context-windows-wont-save). The shared lesson, consistent with OpenAI's harness post: do not paste the whole dictionary into every prompt. Give a short map, retrieve the relevant rule or exemplar, and spend tokens on the task.

### 3.5 Briefing templates (copy into the Backlog.md task)

Use the same skeleton for every agent, then add the agent-specific footer. Keep the shared `AGENTS.md` as a table of contents pointing at [DESIGN_RULES.md](../DESIGN_RULES.md), [PRINCIPLES.md](../../PRINCIPLES.md), and `docs/research/`.

**Shared header (all agents)**

```text
Goal: <one sentence, the change a visitor or Avi will notice>
Context: @AGENTS.md, DESIGN_RULES.md section(s) <n>, and these files: <paths>
Constraints: follow DESIGN_RULES.md; no new dependencies without asking; do not invent copy that breaks first-person Avi voice.
Done when: <visible check>, tests or `pnpm` script <name> pass, and a screenshot or preview link is attached to this task.
If you are unsure, restate the goal in your own words, then proceed on reversible work.
```

**Claude Code footer (architect, final UI, design QA)**

```text
You are the design lead and critic, not a variant factory.
Load the Anthropic frontend-design skill for craft only. DESIGN_RULES.md wins on any conflict.
Before coding, name the aesthetic direction in one sentence (Phantom system, Avi as guide, coral/teal/brown, thick outlines).
When the change is visual, open the preview in a browser, interact with it, and iterate until the UX feels calm and the checklist in DESIGN_RULES.md passes.
Do not add purple-blue glow, sparkle icons, generic SaaS feature grids, or red/green alarm colors.
Return: the diff, the preview URL, and a short QA note against the checklist.
```

**Codex footer (implementer, explorer, mechanical work)**

```text
Goal / Context / Constraints / Done when are above. Stay inside that scope.
Prefer the smallest change that satisfies Done when. Do not redesign adjacent components.
If this is a variant task: produce <N=3-5> branches, each on its own preview, each with a one-line difference from the trunk. Do not merge.
Use the cheaper model unless the task is a long refactor. Run the repo's lint and unit checks. If a check fails, fix it before stopping.
If you get stuck after two serious attempts, write what you tried in the Backlog.md task and stop.
```

**Cursor / Grok Bot footer (coordinator)**

```text
You are the coordinator. Do not implement the whole feature in this session if a specialist should.
Plan the work as Backlog.md tasks with a single owner each (claude, codex, cursor-cloud, grok, avi).
Spawn at most 3-5 cloud or Codex variants for visual work. No unsupervised ralph loop.
After specialists return, run the critic (different model than the generator) and leave a merge recommendation for Avi. Only Avi merges to main.
If the same agent mistake happens twice, fix it with a lint, type, or rulebook change, not a longer prompt.
```

**Grok Bot research footer**

```text
Search X first (public metrics, then verify on the web). Cite handles and URLs. Mark unverified claims.
Do not treat listicles or unsourced "surveys" as evidence.
Write findings into docs/research/ or the Backlog.md task, then stop. No drive-by refactors.
```

---

## 4. Multi-agent operating model

This sits on decisions already made in [architecture.md](architecture.md): monorepo with `frontend/` and `backend/`, `AGENTS.md` as the map, Backlog.md for handoff, only Avi merges, generator and critic are different models, GitHub Actions runs the loop, Vercel hosts the site.

### Roles

| Role | Default agent | Backup | Writes to | May merge? |
| --- | --- | --- | --- | --- |
| Coordinator / planner | Grok Bot or Cursor with `/poteto-mode` | Claude in plan mode | Backlog.md tasks, handoff notes | No |
| Architect | Claude Code | Cursor on a Claude or Fable model (API-priced) | design notes, types, interfaces | No |
| Implementer | Codex | Cursor cloud agent on a cheap model | feature branch, preview | No |
| Explorer / variant generator | Codex or a Grok/Cursor cloud swarm | — | 3-5 preview branches, screenshots | No |
| Critic (rulebook + novelty) | A *different* model than the generator, preferably Claude | A second vendor's model | scores in the event log | No |
| Design QA | Claude Code with a browser | Playwright script the critic runs | QA note, screenshots | No |
| Research on X / tools | Grok Bot | — | `docs/research/` | No |
| Merge and taste | Avi | — | `main`, approved exemplars | **Yes, only Avi** |

### Handoff through Backlog.md

One task, one file, one owner. The owner claims it with a commit. The brief in the file is the briefing template above. When done, the agent appends: preview URL, scores, what it tried, and a recommended next owner. No agent starts a second in-progress task in the same area without closing or parking the first. If a later upgrade to Beads is needed for many parallel agents, that path is already noted in `architecture.md`.

### Parallelism limits

- **v1:** one implementer and one critic at a time, plus at most 3 to 5 design variants on a single component.
- **Do not** run an unsupervised "keep going until done" loop on `main`. Karpathy wants supervision; poteto says large swarms are where cost comes from; earlier research already warned that a loop past a score plateau starts gaming the judge.
- **Coordinator stays local** (Cursor or Grok Bot). Specialists may be cloud agents.

### Review gates (in order)

1. Mechanical: lint, typecheck, unit tests, rulebook checker (deterministic).
2. Critic model scores brand fit and novelty. The generator cannot edit the checker or the judge prompt.
3. Visual: Playwright or Claude-in-browser screenshots against the last approved trunk stills.
4. Avi's thumbs up or down, with a one-line reason, saved as training data.
5. Only then merge to the trunk.

### Token budgets (starting point, not a religion)

- Keep `AGENTS.md` under about 100 lines, as OpenAI recommends, with pointers into [DESIGN_RULES.md](../DESIGN_RULES.md) and `docs/`.
- Default cheap models (Codex Luna, Grok) for exploration and mechanical work. Spend Claude / Fable / Astra only on architecture, final UI, and QA.
- One visual component per cycle. Three to five variants, not a grid of twenty.
- Stop a cycle when a score target is hit, scores plateau, the round cap (3 to 5) is hit, or Avi picks. Do not "just run it overnight" without a cap.
- If Claude and Codex disagree on a visual, do not average them. Show Avi both.

---

## 5. Tool inventory

**Important:** I do not know which plans Avi actually pays for. Figures below are public US list prices, excluding tax, checked on 28 Nov 2026. Confirm in each product's billing page. In 2026, **Cursor, Grok, and X are one product**: [The X Subscription](https://x.ai/pricing), also shown at [cursor.com/pricing](https://cursor.com/pricing). Claude and ChatGPT/Codex are still billed separately.

### What Avi already uses (typical public tiers)

| Tool | Typical public US list price (confirm his) | What matters for WithAvi |
| --- | --- | --- |
| **The X Subscription** (X + Grok + Cursor) | Free $0 (limited). Plus $8/mo (Cursor + Grok models only, X checkmark, fewer ads). Premium $30/mo, 4x Plus usage: Grok Bot, cloud agents and automations, code hosting, Bugbot-style review, third-party models at API list price, video/image gen, ad-free on most surfaces. Super $100/mo (15x). Ultra $200/mo (50x). Usage pool is weekly and shared across Grok and Cursor. Docs also list annual list prices of $80 / $300 / $1,000 / $2,000. Source: [x.ai/pricing](https://x.ai/pricing), [docs.x.ai/x-subscription/pricing](https://docs.x.ai/x-subscription/pricing). | Plus is not enough if he wants Grok Bot, cloud agents, or Claude/GPT inside Cursor. Those start at Premium, and third-party models are extra at API rates. If he already has Premium or above, he may already be paying for Cursor and Grok together, not as two bills. |
| **Claude** (Anthropic) | Free $0, no Claude Code. Pro $20/mo or $17/mo billed annually ($200 up front): Claude Code, scheduled tasks, more usage. Max $100/mo (monthly only): 5x Pro usage, Fable included up to half the weekly limit, $100/mo API credits. Ultra $200/mo: 10x Pro weekly, no 5-hour limit for verified accounts, $200/mo API credits. Source: [claude.com/pricing](https://claude.com/pricing). | Claude Code requires Pro or higher. A serious design-QA loop will likely want Max if Pro caps out. Do not assume he is on Max. |
| **ChatGPT + Codex** (OpenAI) | Free $0, limited Codex trial. Go $8/mo (US list, official announcement). Plus $20/mo: "a few focused coding sessions each week," CLI/IDE/web. Pro is monthly only: Pro 100 $100, Pro 200 $200, Pro 500 $500, longer Codex sessions; Astra and Ultrafast rules vary by tier. Credits can extend usage. API keys are billed separately. Sources: [chatgpt.com/pricing](https://chatgpt.com/pricing/), [chatgpt.com/codex/pricing](https://chatgpt.com/codex/pricing/), [Plus help](https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus), [Pro tiers](https://help.openai.com/en/articles/9793128-about-chatgpt-pro-tiers), [Introducing ChatGPT Go](https://openai.com/index/introducing-chatgpt-go/). | Plus may be tight if Codex is the daily implementer. Pro 100 is the first plan described as all-day Codex. Confirm his tier before planning a 24/7 implementer. |
| **Vercel** | Hobby $0, with tight cron and duration limits (see `architecture.md`: Hobby cron once per day, functions capped). Pro $20/mo plus usage, $20 usage credit, much higher CDN and function ceilings. Enterprise custom. Source: [vercel.com/pricing](https://vercel.com/pricing). | Site and preview URLs belong on Vercel. The improvement loop does not, on Hobby. GitHub Actions remains the runner. |
| **Supabase** | Free $0 (2 active projects, 500 MB DB, paused after a week idle). Pro from $25/mo, $10 compute credit covering one Micro, 8 GB disk, no idle pause. Team $599/mo. Source: [supabase.com/pricing](https://supabase.com/pricing). | Already chosen for site data and pgvector. Free is fine while the project is small; watch the pause rule. |
| **GitHub** | Free $0: unlimited public repos, Actions minutes **free on public repos**, $12 compute included for private. The marketing page now leads with Free, Team $4/user/mo, Enterprise $21/user/mo. Docs still describe a personal Pro plan with $18 compute for private repos. Source: [github.com/pricing](https://github.com/pricing), [GitHub's plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans). | A public `withavi` repo can run the Actions loop on the Free plan. No need to pay GitHub just to host this. |
| **Obsidian** | App is free for personal use. Catalyst $25 one-time (optional). Sync $4/user/mo billed annually ($5 monthly). Publish $8/site/mo billed annually. 40% student discount on Sync and Publish. Source: [obsidian.md/pricing](https://obsidian.md/pricing). | The git-backed `vault/` in the repo is enough to start. Sync is optional convenience, not a foundation requirement. |

### Capabilities he does not have yet, and the open-source pick

Pick one, sign up or self-host later, do not install all of them now.

| Needed capability | Best open-source (or free-enough) pick | One-line reason |
| --- | --- | --- |
| Product analytics / event store for the site and the design loop | [PostHog](https://github.com/PostHog/posthog) (self-host, or their free cloud) | Open-source product analytics and session replay; enough for showcase and loop events. High-volume trading ticks still go to self-hosted ClickHouse later, as in `architecture.md`. |
| Vector database | pgvector in Supabase | Already in the plan. Do not add a second vector product. |
| LLM observability / tracing | [Langfuse](https://github.com/langfuse/langfuse) (MIT core; self-host) | Traces, prompt versions, and evals without a new vendor lock-in. The `ee/` folder is commercial; stick to the MIT core. |
| Eval harness for the critic and rulebook | [promptfoo](https://github.com/promptfoo/promptfoo) | Lightweight, file-based evals Avi can run in CI against fixture pages and critic prompts. |
| Job scheduler for the loop | GitHub Actions | Already decided; free on the public repo. Revisit Temporal or a worker only if Actions becomes the bottleneck. |
| Screenshot / visual regression | [Playwright](https://playwright.dev) plus pixel comparison (built-in or [pixelmatch](https://github.com/mapbox/pixelmatch)) | Real browser stills of each preview, no Chromatic bill. This is also Boris's "give it a way to verify" path, scripted. |
| Design asset generation | [ComfyUI](https://github.com/comfyanonymous/ComfyUI) | Open, local, and the right place to attach a later Avi-style LoRA. If his X plan is Premium or above, Grok Imagine can fill early exploration, but ComfyUI is the durable OSS path. |
| Character animation (Avi moods) | [Rive](https://rive.app) free individual editor, with [Lottie](https://airbnb.io/lottie/#/) as the fully open fallback | Rive is the right tool for mascot state machines (idle, think, wink, win, oops). The editor is free for individuals but not fully open source, so Lottie plus Motion is the OSS alternative if that distinction matters. |

Do not add a tool because the table has a row. The repo principle is functional, not full.

---

## 6. Language for the pipeline

**Recommendation: TypeScript plus [Effect](https://effect.website/) in the monorepo. Python only at the ML edges. Do not start in Scala, Rust, or Go.**

Avi is right that a "hard," typed, pipeline-shaped language is a better foundation than a pile of Python scripts. He is pointing at the wrong default runtime.

- The site is already headed at Vercel and TypeScript. One language for frontend, the agent harness, the critic, and the append-only event log means shared types, one CI, and agents that are at their strongest. Effect-TS is the closest TypeScript relative to Scala's ZIO: typed errors, typed dependencies, structured concurrency, retries, and (as of late 2026) an `effect/eventlog` module aimed at exactly the kind of append-only log `architecture.md` wants.
- Effect's own positioning is "TypeScript for the AI era," and it is already used in production agent codebases (they cite OpenCode and OpenRouter). LLMs write more correct TypeScript than Scala, which matters when Codex and Claude are the typists.
- Python stays for Granite fine-tunes, style LoRAs, and research scripts. Keep those in a small `python/` package at the edge, with a typed TypeScript API in front. Do not let Python become the trunk.
- Scala, ZIO, fs2, and Spark are excellent for a data-engineering team already on the JVM. For a solo student they add a second build, a second deploy story, and weaker agent coding ability, without a Vercel-shaped frontend path. Boris's own advice is the decisive one: read the Red Book, "you're probably never going to use Scala day-to-day," and think in types in the language you actually ship (for him, TypeScript and Python).
- Rust or Go can wait for a measured hot path (for example a ClickHouse ingest worker) after there is a real bottleneck. That is a later branch, not the foundation.

How to take the Red Book seriously without switching languages: study its lessons (pure pipelines, typed errors, resource safety), encode them in Effect, and put those types in `packages/` so every agent has to follow them. That is foundation-first. Starting a Scala service in week one would be a shortcut that looks like rigor.

---

## 7. What Avi should confirm

1. **The X Subscription tier** (Plus / Premium / Super / Ultra), and whether Cursor and Grok are already on that one bill.
2. **Claude plan** (Pro / Max / Ultra) and whether he is hitting weekly limits when using Claude Code.
3. **ChatGPT plan** (Go / Plus / Pro 100, 200, or 500) and whether Codex is already tight on Plus.
4. **Vercel** Hobby vs Pro.
5. **Supabase** Free vs Pro, and whether the free-project pause has already bitten.
6. Whether he wants **Obsidian Sync**, or is happy with the git vault only.
7. After he confirms the above, we can say whether the first paid upgrade that actually unlocks the loop is Claude Max, ChatGPT Pro, X Premium (for cloud agents and Grok Bot), or nothing.

---

## Source index (checked 28 Nov 2026)

### X, high or notable engagement

- Lauren Tan [@poteto](https://x.com/poteto): [pstack tutorial](https://x.com/poteto/status/2110757066709356851), [/reframe](https://x.com/poteto/status/2125029185379008573), [/correct](https://x.com/poteto/status/2106542593656111276), [/in-your-own-words](https://x.com/poteto/status/2110047236369547621), [verification skill](https://x.com/poteto/status/2082874054483255805), [first and last mile](https://x.com/poteto/status/2107510472601985336), [types over prose](https://x.com/poteto/status/2110498629307990461), [low-trust loops](https://x.com/poteto/status/2063815573361111470), [cloud coordinator](https://x.com/poteto/status/2084844251100438890).
- Boris Cherny [@bcherny](https://x.com/bcherny): [verify your work, 2-3x quality](https://x.com/bcherny/status/2007179861115511237), [slash commands](https://x.com/bcherny/status/2007179847949500714), [/loop and /schedule](https://x.com/bcherny/status/2038454341884154269), [hooks](https://x.com/bcherny/status/2021701059253874861), [don't stop until proven](https://x.com/bcherny/status/2042352725481177315).
- Andrej Karpathy [@karpathy](https://x.com/karpathy): [autoresearch packaged](https://x.com/karpathy/status/2030371219518931079), [recipe, not a product](https://x.com/karpathy/status/2031137476438548874), [dislikes headless ralph loops](https://x.com/karpathy/status/2031626487401771219).
- Practitioner comparisons: [roccoloconte, 22 Feb 2026](https://x.com/roccoloconte/status/2025490979759808524) (low engagement), [wustep, 14 Jul 2026](https://x.com/wustep/status/2076859309359866161) (low engagement, careful).

### Official docs and primary sources

- Anthropic pricing: https://claude.com/pricing
- Anthropic frontend-design skill: https://github.com/anthropics/skills/blob/HEAD/skills/frontend-design/SKILL.md
- OpenAI pricing: https://chatgpt.com/pricing/ , https://chatgpt.com/codex/pricing/ , https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus , https://help.openai.com/en/articles/9793128-about-chatgpt-pro-tiers , https://openai.com/index/introducing-chatgpt-go/
- OpenAI Codex guidance: https://learn.chatgpt.com/guides/best-practices , https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide , https://openai.com/index/harness-engineering/
- The X Subscription / Cursor: https://x.ai/pricing , https://cursor.com/pricing , https://docs.x.ai/x-subscription/pricing
- Vercel, Supabase, GitHub, Obsidian: https://vercel.com/pricing , https://supabase.com/pricing , https://github.com/pricing , https://docs.github.com/en/get-started/learning-about-github/githubs-plans , https://obsidian.md/pricing
- Boris interview (Red Book quote): https://www.developing.dev/p/boris-cherny-creator-of-claude-code
- Books: https://www.oreilly.com/library/view/programming-typescript/9781492037644/ , https://www.manning.com/books/functional-programming-in-scala
- Effect: https://effect.website/
- Karpathy autoresearch: https://github.com/karpathy/autoresearch
- Token measurements: https://tokensave.app/data/claude-code-vs-codex-tokens , https://trupathventures.net/labs/research/cross-harness-cv-benchmark
- AI Engineer talks: https://ai.engineer/talks/WP3hjUXd918-context-engineering-in-2026-compaction-memory-cost , https://ai.engineer/talks/DrfyORO8RqA-why-bigger-context-windows-wont-save

### Loaded in this environment

- `poteto-mode` skill (pstack), summarized above.

## Sources
Every external source cited above, as a link.
- [x.com/poteto](https://x.com/poteto)
- [x.ai/pricing](https://x.ai/pricing)
- [x.com/roccoloconte/status/2025490979759808524](https://x.com/roccoloconte/status/2025490979759808524)
- [x.com/wustep/status/2076859309359866161](https://x.com/wustep/status/2076859309359866161)
- [tokensave.app/data/claude-code-vs-codex-tokens](https://tokensave.app/data/claude-code-vs-codex-tokens)
- [trupathventures.net/labs/research/cross-harness-cv-benchmark](https://trupathventures.net/labs/research/cross-harness-cv-benchmark)
- [www.futureproofing.dev/resources/ai-native-team/claude-code-vs-cursor-token-efficiency-...](https://www.futureproofing.dev/resources/ai-native-team/claude-code-vs-cursor-token-efficiency-2026)
- [aiterm.app/blog/ai-coding-agents-compared/](https://aiterm.app/blog/ai-coding-agents-compared/)
- [x.com/ba_niu80557/status/2052222048517443651](https://x.com/ba_niu80557/status/2052222048517443651)
- [claude.com/pricing](https://claude.com/pricing)
- [x.com/poteto/status/2110498629307990461](https://x.com/poteto/status/2110498629307990461)
- [x.com/poteto/status/2107510472601985336](https://x.com/poteto/status/2107510472601985336)
- [x.com/poteto/status/2110757066709356851](https://x.com/poteto/status/2110757066709356851)
- [x.com/poteto/status/2125029185379008573](https://x.com/poteto/status/2125029185379008573)
- [x.com/poteto/status/2110047236369547621](https://x.com/poteto/status/2110047236369547621)
- [x.com/poteto/status/2106542593656111276](https://x.com/poteto/status/2106542593656111276)
- [x.com/poteto/status/2082874054483255805](https://x.com/poteto/status/2082874054483255805)
- [x.com/poteto/status/2063815573361111470](https://x.com/poteto/status/2063815573361111470)
- [x.com/poteto/status/2059793670359204225](https://x.com/poteto/status/2059793670359204225)
- [x.com/bcherny](https://x.com/bcherny)
- [www.oreilly.com/library/view/programming-typescript/9781492037644/](https://www.oreilly.com/library/view/programming-typescript/9781492037644/)
- [www.manning.com/books/functional-programming-in-scala](https://www.manning.com/books/functional-programming-in-scala)
- [www.developing.dev/p/boris-cherny-creator-of-claude-code](https://www.developing.dev/p/boris-cherny-creator-of-claude-code)
- [x.com/bcherny/status/2007179861115511237](https://x.com/bcherny/status/2007179861115511237)
- [x.com/bcherny/status/2007179847949500714](https://x.com/bcherny/status/2007179847949500714)
- [x.com/bcherny/status/2038454341884154269](https://x.com/bcherny/status/2038454341884154269)
- [x.com/bcherny/status/2021701059253874861](https://x.com/bcherny/status/2021701059253874861)
- [x.com/bcherny/status/2042352725481177315](https://x.com/bcherny/status/2042352725481177315)
- [github.com/anthropics/skills/blob/HEAD/skills/frontend-design/SKILL.md](https://github.com/anthropics/skills/blob/HEAD/skills/frontend-design/SKILL.md)
- [learn.chatgpt.com/guides/best-practices](https://learn.chatgpt.com/guides/best-practices)
- [developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide)
- [openai.com/index/harness-engineering/](https://openai.com/index/harness-engineering/)
- [github.com/karpathy/autoresearch](https://github.com/karpathy/autoresearch)
- [x.com/karpathy/status/2030371219518931079](https://x.com/karpathy/status/2030371219518931079)
- [x.com/karpathy/status/2031137476438548874](https://x.com/karpathy/status/2031137476438548874)
- [x.com/karpathy/status/2031626487401771219](https://x.com/karpathy/status/2031626487401771219)
- [ai.engineer/talks/WP3hjUXd918-context-engineering-in-2026-compaction-memory-cost](https://ai.engineer/talks/WP3hjUXd918-context-engineering-in-2026-compaction-memory-cost)
- [ai.engineer/talks/DrfyORO8RqA-why-bigger-context-windows-wont-save](https://ai.engineer/talks/DrfyORO8RqA-why-bigger-context-windows-wont-save)
- [cursor.com/pricing](https://cursor.com/pricing)
- [docs.x.ai/x-subscription/pricing](https://docs.x.ai/x-subscription/pricing)
- [chatgpt.com/pricing/](https://chatgpt.com/pricing/)
- [chatgpt.com/codex/pricing/](https://chatgpt.com/codex/pricing/)
- [help.openai.com/en/articles/6950777-what-is-chatgpt-plus](https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus)
- [help.openai.com/en/articles/9793128-about-chatgpt-pro-tiers](https://help.openai.com/en/articles/9793128-about-chatgpt-pro-tiers)
- [openai.com/index/introducing-chatgpt-go/](https://openai.com/index/introducing-chatgpt-go/)
- [vercel.com/pricing](https://vercel.com/pricing)
- [supabase.com/pricing](https://supabase.com/pricing)
- [github.com/pricing](https://github.com/pricing)
- [docs.github.com/en/get-started/learning-about-github/githubs-plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans)
- [obsidian.md/pricing](https://obsidian.md/pricing)
- [github.com/PostHog/posthog](https://github.com/PostHog/posthog)
- [github.com/langfuse/langfuse](https://github.com/langfuse/langfuse)
- [github.com/promptfoo/promptfoo](https://github.com/promptfoo/promptfoo)
- [playwright.dev](https://playwright.dev)
- [github.com/mapbox/pixelmatch](https://github.com/mapbox/pixelmatch)
- [github.com/comfyanonymous/ComfyUI](https://github.com/comfyanonymous/ComfyUI)
- [rive.app](https://rive.app)
- [airbnb.io/lottie/#/](https://airbnb.io/lottie/#/)
- [effect.website/](https://effect.website/)
- [x.com/poteto/status/2084844251100438890](https://x.com/poteto/status/2084844251100438890)
- [x.com/karpathy](https://x.com/karpathy)
