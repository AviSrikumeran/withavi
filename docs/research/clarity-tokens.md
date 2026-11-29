---
title: "Clarity and tokens: LLMCompiler, SynCode, token tools, docs style"
date: 2026-11-28
summary: "Critic replies are strict JSON checked by Effect Schema. An LLMCompiler task DAG and local grammars such as SynCode come later."
status: research
author: Grok Bot for Avinash Sri-Kumeran
related: [data-pipeline.md, slm-design-loop.md, github-stars.md, agent-playbook.md, architecture.md]
---

# Clarity and tokens

Researched Sat 28 Nov 2026, 8:50–10:00 PM CST. Stars, licences and push dates come from the GitHub REST API that night. Push dates are converted to CST.

## 0. Do this first (about 40 min)

1. Paste the rule block in §4 into the root `AGENTS.md`. **5 min.**
2. Write `CriticVerdict` as an Effect Schema in `packages/schema`, then send it as a strict JSON schema to the critic model (§2.4). **20 min.**
3. Install `rtk-oss`, then run `rtk init -g`. **5 min.**
4. Put stable text (rules, tokens, schema) first in every prompt and the changing part last, so prompt caching hits (§3). **10 min.**

Next: after step 2, rerun one critic call and check that `Schema.decodeUnknown` passes with no retry.

## 1. LLMCompiler: plan once, run in parallel, never rerun

**Paper:** [An LLM Compiler for Parallel Function Calling](https://arxiv.org/abs/2312.04511). Kim, Moon, Tabrizi, Lee, Mahoney, Keutzer, Gholami (UC Berkeley, SqueezeAI Lab). **ICML 2024**, verified.
**Code:** [SqueezeAILab/LLMCompiler](https://github.com/SqueezeAILab/LLMCompiler): 1,904 stars, MIT, last push 9 Jul 2024. Treat it as a reference design, not a dependency. A [LangGraph port](https://github.com/langchain-ai/langgraph/blob/main/examples/llm-compiler/LLMCompiler.ipynb) also exists.

### 1.1 The idea in 3 parts
1. **Planner:** the LLM writes the whole plan at once as numbered tasks, with placeholders for dependencies, for example `$1 = search(A)`, `$2 = search(B)`, `$3 = math($1 / $2)`.
2. **Task Fetching Unit:** sends out every task whose inputs are ready, and swaps `$1` for the real value.
3. **Executor:** runs ready tasks in parallel. A join step then answers, or replans when the flow depends on results (the Game of 24 test).

Streaming tasks from the planner straight to the executor adds up to 1.3x speed.

### 1.2 Reported gains (vs ReAct, from the paper)
| Benchmark | Speed | Cost | Accuracy |
|---|---|---|---|
| HotpotQA | 1.80x | 3.37x cheaper | higher |
| Movie Recommendation | 3.74x | 6.73x cheaper | higher |
| ParallelQA (their own) | 2.15–2.27x | 4.65x cheaper | up to +9 pts |
| Game of 24 (replanning) | 2x vs Tree-of-Thoughts | — | — |
| WebShop | up to 101.7x | — | +25.7% success |

**Why this is Avi's "everything gets rerun" problem:** ReAct fails in 2 ways, by **calling the same function again** and by **stopping early**. With LLaMA-2 70B, about **20% of ParallelQA examples had repeated function calls** under ReAct (paper §5.2, Appendix A). A written plan with explicit dependencies removes both.

### 1.3 How we apply it (apps/worker, Effect-TS)
1. **One typed task.** `Task = { id, tool, args, deps: TaskId[], key }`, where `key = sha256(tool + canonical(args) + model + rulebook_version)`.
2. **The plan is strict JSON.** The planner returns `Plan = { tasks: Task[] }` via structured outputs (§2). If it fails Effect Schema decoding, there's no run.
3. **Check before running.** If an event `task.done` with the same `key` exists, reuse its result. That makes reruns impossible by construction, the same idempotency rule as the `events` table (`content_hash`).
4. **Run ready tasks** with `Effect.all(ready, { concurrency: 4 })`. Cap it in `loop/budget.yml`.
5. **Log every state change** as an event: `task.planned`, `task.started`, `task.done`, `task.failed`. Each carries `parent_id = plan id`, so `/ops` can draw the DAG.
6. **Replan only on `task.failed`** or an explicit join verdict. Cap it at 2 replans per cycle.

**Example: one critic cycle as a DAG**
```text
$1 screenshot(desktop)   $2 screenshot(mobile)   $3 lighthouse   $4 axe   $5 impeccable_lint   $6 rulebook_check
$7 critic(model_B, $1,$2,$3,$4,$5,$6)    -> CriticVerdict (strict JSON)
$8 join -> event variant.scored
```
Tasks 1–6 run in parallel. Today they run in series, so this saves roughly 4–5 of the 6 waits. That's an estimate; measure it in Langfuse.

## 2. SynCode and Structured LLM (UIUC)

### 2.1 Who built it (verified)
- **Professor:** [Sasa Misailovic](https://misailo.web.engr.illinois.edu/) (UIUC CS), with **Gagandeep Singh** ([FOCAL Lab](https://ggndpsngh.github.io/publications/)). Main students: Shubham Ugare and Tarun Suresh.
- **"Structured LLM"** is the project's name: [structuredllm.com](https://structuredllm.com), GitHub org [structuredllm](https://github.com/structuredllm). It covers "grammar augmentation, iterative structured generation with backtracking, and reasoning-augmented constrained decoding."

### 2.2 The papers
| Paper | Venue | What it adds | Code |
|---|---|---|---|
| [SynCode](https://arxiv.org/abs/2403.01632) (Ugare, Suresh, Kang, Misailovic, Singh) | [TMLR 2025](https://mlanthology.org/tmlr/2025/ugare2025tmlr-syncode/) | Grammar-constrained decoding for any CFG. An offline "DFA mask store" makes it fast. **0 JSON syntax errors; 96.07% fewer syntax errors in Python and Go.** The README claims 10–20% faster than unconstrained on JSON | [structuredllm/syncode](https://github.com/structuredllm/syncode): 341 stars, MIT, push 19 Jan 2026 |
| [IterGen](https://arxiv.org/abs/2410.07295) (Ugare, Gumaste, Suresh, Singh, Misailovic) | ICLR 2025 | Backtracking by grammar symbol with the KV cache kept, so you can fix one bad field without regenerating everything. Tested on SQL, Vega-Lite and privacy leaks | [structuredllm/itergen](https://github.com/structuredllm/itergen): 24 stars, MIT, push 19 Mar 2025 |
| [CRANE](https://arxiv.org/abs/2502.09061) (Banerjee, Suresh, Ugare, Misailovic, Singh) | ICML 2025 | A too-strict grammar **hurts reasoning**. Let the model reason freely, then constrain only the answer. Up to **+10 pts** on GSM-Symbolic and FOLIO | [uiuc-focal-lab/CRANE](https://github.com/uiuc-focal-lab/CRANE): 9 stars, MIT |
| [Agent-C](https://arxiv.org/abs/2512.23738) (Kamath, …, Singh, Misailovic) | arXiv Dec 2025 | Constrains **agent tool-call order** (for example "auth before data") with a DSL plus SMT. **100% conformance.** Claude Sonnet 4.5 went from 77.4% to 100%, and utility also rose | [structuredllm/agent-c](https://github.com/structuredllm/agent-c): code "coming soon" |
| [DINGO](https://arxiv.org/abs/2505.23061) | arXiv May 2025 | The same guarantees for diffusion LLMs | [uiuc-focal-lab/DINGO](https://github.com/uiuc-focal-lab/DINGO) |
| [UTF-8 Plumbing](https://arxiv.org/abs/2511.05578) | COLM 2025 | Byte-level tokenizers can emit broken UTF-8. A real edge case for constrained decoders | — |

### 2.3 Grammar-constrained decoding in 4 lines
1. At each step, the model scores every possible next token.
2. A parser for the grammar (JSON Schema, regex or CFG) knows which tokens keep the output valid.
3. Every invalid token gets masked to probability 0 before sampling.
4. The result can't be malformed. SynCode proves it is **sound** (never invalid) and **complete** (never blocks something valid).

**Limit:** it guarantees **syntax, not meaning or taste.** Valid JSON can still be a bad verdict, so decode with Effect Schema and keep the human pick.

### 2.4 Who supports it (checked 28 Nov 2026)
| Stack | Support | Notes |
|---|---|---|
| [vLLM](https://github.com/vllm-project/vllm) (97,779 stars) | `structured_outputs`: `json`, `regex`, `choice`, `grammar`, `structural_tag` | Backends: `auto`, `xgrammar`, `guidance`. `lm-format-enforcer` was removed in v0.35.0 ([docs](https://github.com/vllm-project/vllm/blob/main/docs/features/structured_outputs.md)) |
| [XGrammar](https://github.com/mlc-ai/xgrammar) | Engine (2,030 stars, Apache-2.0) | vLLM's default class of backend |
| [llguidance](https://github.com/guidance-ai/llguidance) | Engine (926 stars, MIT) | **OpenAI uses it for its CFG tools** |
| [llama.cpp](https://github.com/ggml-org/llama.cpp) | [GBNF grammars](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md) and JSON schema | Good for a Mac or Ollama |
| [MLX](https://github.com/ml-explore/mlx-lm) | `logits_processors` hook. Use it through Outlines (`MLXLM`) | Apple Silicon |
| [Outlines](https://github.com/dottxt-ai/outlines) | One API across Transformers, llama.cpp, MLX, vLLM, SGLang, OpenAI, Anthropic, Gemini | 16,030 stars, Apache-2.0 |
| SynCode | Hugging Face `transformers` logits processor | Built-in grammars: JSON, Python, Go, Java, SQL, C. **No TypeScript or TSX** |
| **Closed APIs** | Claude: [JSON outputs + `strict: true` tools](https://platform.claude.com/docs/en/build-with-claude/structured-outputs). OpenAI: Structured Outputs plus [Lark/regex CFG for custom tools](https://developers.openai.com/api/docs/guides/function-calling) (GPT-5+). DeepSeek: [`json_object` only](https://api-docs.deepseek.com/guides/json_mode), with no schema enforcement | Claude's schema subset: `additionalProperties: false`, no `oneOf`, `minItems` only 0 or 1. Grammars are cached for 24 h |

**Correction to the brief:** closed APIs aren't JSON-only anymore. OpenAI accepts a real CFG. Claude and DeepSeek can't take your own grammar, and DeepSeek can't even enforce a schema, so always validate on our side.

### 2.5 How we use it
1. **Critic = strict JSON.** One schema in `packages/schema`:
   `CriticVerdict = { variant_id, scores: {brand, novelty, a11y, motion} (ints 0–10), rule_hits: RuleId[], verdict: "keep"|"drop"|"ask_avi", reason (max 200 chars) }`.
2. **One source of truth.** Effect Schema → `Schema.toJsonSchemaDocument(...)` (effect 4.1.7, verified) → provider `json_schema`. Decode the reply with `Schema.decodeUnknown`. Effect's `effect/ai` already has `LanguageModel.generateObject` plus `AnthropicStructuredOutput` and `OpenAiStructuredOutput` helpers. **Note:** `architecture.md` says Zod for `packages/schema`. Use Effect Schema instead, so there's one schema library.
3. **Reason, then constrain (CRANE).** Give the critic a free `notes` field *before* the scores, or run a short free-text pass first. Don't force a bare score.
4. **Generator emits a spec, not raw TSX.** No TSX grammar exists. So the generator outputs a `ComponentSpec` JSON whose colors, spacing and motion are **enums from `tokens.json`**: coral, teal, brown, and the spring presets. That makes "no purple gradient" impossible to write. A deterministic codegen turns the spec into TSX, then `tsc` plus lint check it. Freeform TSX stays for Claude and Codex, gated by the typechecker.
5. **Local models** (Qwen bake-off, later Granite 4.2 8B): serve on vLLM or llama.cpp with the same JSON schema. Try SynCode or IterGen only if we need a custom grammar, such as a trade-order DSL for Granite.
6. **Agent-C idea for trading later:** order rules like "risk check before order" become a hard constraint, not a prompt. Watch [agent-c](https://github.com/structuredllm/agent-c) for the code release.

## 3. Token minimization: ranked
Push dates are CST. Claims are each project's own; measure on our repo in Langfuse before keeping one.

| # | Tool or technique | Stars · licence · last push | Saves | Rank |
|---|---|---|---|---|
| 1 | **Prompt caching** ([Claude](https://platform.claude.com/docs/en/build-with-claude/prompt-caching), [OpenAI](https://developers.openai.com/api/docs/guides/prompt-caching)) | built in | Claude cache reads cost about 0.1x input (Haiku 5.5: $0.10 → $0.01/MTok). Writes cost 1.25x (5 min) or 2x (1 h). OpenAI cached input is up to 95% off | **Use now** |
| 2 | [RTK](https://github.com/rtk-ai/rtk), **`rtk-oss` edition** | 88,137 · Apache-2.0 (OSS build; the full build adds BUSL-1.1) · 28 Nov | Shrinks shell and test output, "up to 90%" | **Use now** |
| 3 | [Ponytail](https://github.com/DietrichGebert/ponytail) | 200,876 · MIT · 21 Nov | Agent writes less code. Self-reported 22% fewer tokens (agentic benchmark) | **Use now** |
| 4 | **Compact AGENTS.md** + [i-have-adhd](https://github.com/ayghri/i-have-adhd) rules | 62,906 · MIT · 28 Nov | Root file ≤100 lines, loaded every turn. Short outputs | **Use now** (§4) |
| 5 | [repomix](https://github.com/yamadashy/repomix) `--compress` | 29,494 · MIT · 27 Nov | Tree-sitter keeps signatures and drops bodies. For briefing a fresh agent once | **Use now**, on demand |
| 6 | [aider repo map](https://aider.chat/docs/repomap.html) (pattern) | 50,298 · Apache-2.0 · 22 May | Ranks files on a dependency graph inside a 1k-token budget | **Later**: copy the idea into a `docs/CODEMAP.md` generator |
| 7 | [code-review-graph](https://github.com/tirth8205/code-review-graph) **or** [Serena](https://github.com/oraios/serena) | 32,972 · MIT · 16 Nov / 31,790 · custom · 27 Nov | Agents read symbols, not whole files | **Later**: pick ONE once agents visibly over-read |
| 8 | [Headroom](https://github.com/headroomlabs-ai/headroom) | 81,090 · Apache-2.0 · 28 Nov | 21–57% fewer input tokens on 4 agent scenarios; 90%+ on repeated JSON and logs | **Later**: for worker logs fed to models |
| 9 | [TOON](https://github.com/toon-format/toon) | 25,673 · MIT · 26 Nov | Compact JSON for prompts (example: about 117 → 66 tokens) | **Later**: for reference lists fed *to* the critic. Never for outputs |
| 10 | [LLMLingua / LongLLMLingua](https://github.com/microsoft/LLMLingua) | 6,882 · MIT · 23 Nov | Up to 20x prompt compression | **Later**: long research context only, not code |
| 11 | [Caveman](https://github.com/JuliusBrussee/caveman) | 123,552 · Apache-2.0 · 28 Nov | 33.2% fewer input tokens (their test) | **Skip for now**: overlaps with RTK plus i-have-adhd. A second proxy risks breaking the prompt cache |
| 12 | [context-mode](https://github.com/mksglu/context-mode) | 34,567 · custom licence · 27 Nov | Keeps tool output out of context | **Skip**: unclear licence, overlaps with RTK and Headroom |

**Rule:** at most one proxy in the request path at a time. Proxies that rewrite traffic can break the prompt cache, which is item 1 and the biggest win.

## 4. AGENTS.md rule block (paste as-is)
```markdown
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
```

## 5. Where it plugs in
| Piece | Lives in | Stage |
|---|---|---|
| `CriticVerdict`, `Plan`, `Task`, `ComponentSpec` schemas | `packages/schema` (Effect Schema) | Week 1 |
| Strict JSON calls to the critic | `apps/worker/src/critic` | Week 1 |
| Task DAG runner (plan → fetch → parallel run → join) | `apps/worker/src/loop` | Week 2–3 |
| `task.*` events with an idempotency `key` | `events` table (Supabase) | Week 2 |
| DAG view, cache-hit %, tokens per cycle | `/ops` dashboard, plus Langfuse traces | Week 3 |
| Concurrency, replan and token caps | `loop/budget.yml` (agent can't edit) | Week 2 |
| Docs rule, token budgets | root `AGENTS.md` + `.github/workflows` docs-lint | Week 1 |
| RTK, Ponytail, i-have-adhd | each agent's local config | Week 1 |
| Spec → TSX codegen, enums from `tokens.json` | `packages/rulebook` | Week 3 |
| vLLM or llama.cpp with a JSON schema (Qwen, then Granite) | Modal or the Mac | Bake-off |

## 6. Check in Avi's PDF (when it arrives)
1. **Which paper is it?** LLMCompiler, SynCode, IterGen, CRANE, Agent-C, or a newer, unlisted Structured LLM paper.
2. **Does it work with closed APIs** (Claude, OpenAI), or only with logits access (local models)?
3. **Grammar format:** Lark, EBNF, GBNF or JSON Schema? Is there a TypeScript or TSX grammar?
4. **Measured overhead:** latency per token vs unconstrained, and the model sizes tested (does it cover about 8B, like Granite 4.2 8B?).
5. **Code and licence:** is the repo public, and MIT or Apache?
6. **Reasoning loss:** does it handle the CRANE problem, with free reasoning before the constrained answer?

## 7. Not verified
1. The paper's planner-failure rate is described as "minimal" (Appendix B). I didn't extract a number.
2. The 4–5x critic-cycle saving in §1.3 is an ESTIMATE.
3. All token savings in §3 are vendor or maintainer claims.
4. [RefineStat](https://github.com/structuredllm/RefineStat) is in the org, but I didn't read it.
