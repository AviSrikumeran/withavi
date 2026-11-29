---
title: "GitHub stars triage, Songe deep dive, and 10 gap-filling repos"
date: 2026-11-28
summary: "Avinash has 4 public stars. Songe is a text-only generator sidecar and must never see X post text."
status: research
author: Grok Bot for Avinash Sri-Kumeran
related: [slm-design-loop.md, data-pipeline.md, agent-playbook.md, architecture.md]
---

# GitHub stars triage

Researched Saturday 28 Nov 2026, 8:45–9:30 PM CST. All star counts, licences and push dates come from the GitHub REST API on that night. API times are UTC; star dates are converted to CST.

## 0. Answers first

1. **Star count:** [github.com/AviSrikumeran?tab=stars](https://github.com/AviSrikumeran?tab=stars) shows **4 repos**. Three sources agree: the public API (`/users/AviSrikumeran/starred`), the stars web page, and the authenticated GitHub connector. There are no private stars and no star lists. Most of the "gold" Avi remembers is probably in repos he read but never starred. §4 adds 10 of those.
2. **Songe verdict:** real and promising, but alpha. Pilot it on the Mac as a **text/code generator sidecar** that learns from Avi's corrections. It is **not** the screenshot critic, because it skips vision weights, and it does **not** replace the DPO-on-picks step. Keep anything that touches X content out of it.
3. **Use now:** Ponytail (already picked) and Songe (pilot, record-only first). **Later:** Taby, as a motion reference. **Skip:** Handy for the repo, though it's a good personal dictation tool.

## 1. All stars (complete list)

| Starred (CST) | Repo | Stars | Licence | Last push (UTC) | What it is |
|---|---|---|---|---|---|
| 21 Nov, 10:44 PM | [TRIIIS-LABS/firmware-taby](https://github.com/TRIIIS-LABS/firmware-taby) | 291 | Custom ([LICENSE](https://github.com/TRIIIS-LABS/firmware-taby/blob/main/LICENSE)), not SPDX | 2026-11-28 | Firmware, 84 animations and print files for a desk-buddy AI character on ESP32 AMOLED |
| 21 Nov, 3:39 PM | [sous-labs/songe](https://github.com/sous-labs/songe) | 934 | Apache-2.0 | 2026-11-29 | Training engine for your local model, using idle compute |
| 19 Nov, 4:37 PM | [cjpais/Handy](https://github.com/cjpais/Handy) | 40,658 | MIT | 2026-11-27 | Offline speech-to-text (Whisper/Parakeet), shortcut-to-type |
| 19 Nov, 4:37 PM | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | 200,872 | MIT | 2026-11-22 | Rules file that makes coding agents write less code |

## 2. Songe deep dive

**Exact repo:** [github.com/sous-labs/songe](https://github.com/sous-labs/songe) · PyPI `songe` · site [souslabs.ai](https://souslabs.ai). Sources: [README](https://github.com/sous-labs/songe/blob/main/README.md), [DESIGN.md](https://github.com/sous-labs/songe/blob/main/DESIGN.md), [ROADMAP.md](https://github.com/sous-labs/songe/blob/main/ROADMAP.md), and the [open issues](https://github.com/sous-labs/songe/issues).

### 2.1 What it does
- It's an OpenAI-compatible proxy on `127.0.0.1:7613` between your agent and your local model server. It forwards chat/completions, models and embeddings unchanged, and also serves the Responses API, so Codex CLI can point at it. Every exchange gets logged to SQLite.
- **Hindsight is the training signal.** Lessons come from what happened *after* the model acted: your corrections, stated rules, retries, and tool errors. DESIGN.md §1 puts it this way: "A model cannot learn from its own output alone."
- **Two kinds of Dreams:**
  - **Quick Dream** takes minutes. It writes your stated preferences into the model's instructions, shows a before/after, and can be undone.
  - **Deep Dream** takes an hour or more. The model writes practice scenes from the lessons, then trains a LoRA by **on-policy self-distillation**: the base model sees the lesson and acts as teacher, while the base plus LoRA sees only the scene and acts as student. Forward KL is the loss, and old skills get replayed. Your real conversations are never trained on directly; only the practice scenes are.
- It runs only when the agent is idle, memory is free, and the battery and thermals allow. It stops the moment you come back. It never runs your tools. Cloud is off by default (`songe cloud on` is opt-in, with redaction and a nightly budget).

### 2.2 Model servers and hardware

| | Supported | Tested end to end |
|---|---|---|
| Servers | LM Studio, vLLM, Ollama, llama.cpp, mlx-lm | LM Studio (macOS), vLLM (Linux) |
| Agents | opencode, pi (auto); any OpenAI-compatible client; Codex CLI by manual config | opencode, pi |
| Training | Apple Silicon (MLX); NVIDIA/AMD (PyTorch) | Apple Silicon, NVIDIA |

- **Mac:** yes, if it's **Apple Silicon**. On an Intel Mac or any machine without a GPU, it only proxies and records. Avi's chip is **unknown**, so check  > About This Mac. It needs no external GPU. It calibrates to the memory you have instead of using size tables.
- **Ollama caveat:** DESIGN.md says Ollama removed adapter support in Sept 2026, so Songe's Ollama path is untested. **Use LM Studio or mlx-lm on the Mac.**
- **Text-only:** the weight loader skips `vision`/`visual` tensors ([origin.py](https://github.com/sous-labs/songe/blob/main/src/songe/models/origin.py)). It can't train a screenshot-judging VLM.
- **Granite:** the README's own example default is `granite-4.2-3b-MLX-4bit`. Granite 4.2 **8B** isn't shown. **UNVERIFIED** until it's run.

### 2.3 Safety: the gate before serving
From DESIGN.md §3.5, evaluated on the fused artifact that will actually be served:
1. **Learned:** on a held-out split (split by conversation, permanently), KL to the hindsight teacher must drop by more than a bootstrap noise margin.
2. **Not broken:** KL to the base on general prompts stays under a threshold. Tool-call validity can't drop, and repetition and empty-output rates can't rise.
3. **Enough data:** it trains only once the minimum pool and held-out sizes are reached. Until then it reports "waiting for experience."
4. A **judged gate** compares old and new answers at the moments you reacted to. That judge is cloud-based only when cloud is on ([#186](https://github.com/sous-labs/songe/issues/186)).
5. Version swaps are atomic. It keeps the current and previous versions, `songe undo MODEL` rolls back one step, and `songe forget` deletes logs.

### 2.4 Maturity

| Signal | Value |
|---|---|
| Created | 20 Nov 2026 (**8 days old**) |
| Commits | 227 (latest 28 Nov, 8:30 PM CST) |
| Release | `v0.1.0a15`, labelled alpha in ROADMAP.md |
| Stars / forks / open issues | 934 / 77 / 22 |
| Red flags in issues | [#194](https://github.com/sous-labs/songe/issues/194) "Deep Dream doesn't seem to teach the lesson with default settings"; [#258](https://github.com/sous-labs/songe/issues/258) defaults rejected on Qwen3.8-27B where a higher-LR recipe was adopted; [#262](https://github.com/sous-labs/songe/issues/262) only the first 128 answer tokens trained; [#227](https://github.com/sous-labs/songe/issues/227) per-task adapters show no gain |

Read: the design is careful and the team is shipping daily, but whether Deep Dream actually teaches anything is still an open question. Treat it as an experiment.

### 2.5 Where it fits the WithAvi loop

| Loop piece (see [slm-design-loop.md](slm-design-loop.md)) | Songe? | Why |
|---|---|---|
| Local generator (component/code drafts via opencode or Codex CLI on the Mac) | **Yes, pilot** | Avi's corrections ("no purple gradient", "Avi's outline never changes") are exactly the hindsight it learns from. A Quick Dream turns them into instructions within minutes. |
| Qwen3.5-9B screenshot critic | **No** | It needs vision, and Songe skips vision weights. Keep the ScreenProof-style LoRA from the plan (Unsloth/TRL on Modal). |
| DPO on Avi's blind pairwise picks | **No** | Songe learns from conversation hindsight, not preference pairs. Keep TRL DPO. |
| Frozen eval set / stop rules | Complements | Its internal gate checks for *no harm on your conversations*. WithAvi's frozen, human-judged eval still decides real progress ("never let Qwen grade Qwen"). |
| Later: Granite 4.2 trading agent | **Maybe** | Same pattern: the agent learns from tool errors and outcomes. Verify the 8B first. |

**Pilot steps (about 20 minutes):**
1. Confirm Apple Silicon.
2. Install LM Studio and load a small MLX model.
3. Run `uv tool install songe && songe init`.
4. Leave auto-dream **off** for week 1, so it only records.
5. Turn on Quick Dreams first. Deep Dream comes after the bake-off picks a local model.

### 2.6 X terms conflict
X's developer terms bar using X content to train or fine-tune models (see [data-pipeline.md §3.4](data-pipeline.md)). Songe trains on whatever passes through the proxy. If an agent session puts X post text in context, the practice scenes and LoRA would be derived from X content. **Rules:**
1. Any agent that reads X posts talks to the model server directly, not through Songe. Or run `songe models MODEL off` for that model.
2. Give those agents post IDs and derived scores only, never full text.
3. Keep `songe cloud` off, so nothing leaves the Mac.

## 3. Triage

| Repo | Verdict | Pipeline step | One-line reason | Overlap with picked tools |
|---|---|---|---|---|
| ponytail | **Use now** | Agent harness (token efficiency) | One file, no infra, cuts code the agents write | Already picked; pairs with RTK, which compresses input while Ponytail cuts output |
| songe | **Use now (pilot)** | Stage 8 feed-the-loop / training, generator side | Learns from Avi's corrections on the Mac at $0 | Overlaps Langfuse for logging (keep Langfuse as the source of truth) and the training step (Unsloth/TRL stays for critic and DPO) |
| firmware-taby | **Later** | Motion spec reference | 84 shipped character animations for a desk buddy: a study set for Avi's idle/blink/wave states | Reference only; Rive + Framer Motion remain the tools. Custom licence, so don't copy assets |
| Handy | **Skip (for the repo)** | n/a (personal input) | Great offline dictation for Avi's voice notes, but not part of the loop | None |

**Count:** 4 of 4 stars triaged.

## 4. Ten repos he hasn't starred that fill gaps

All checked on the GitHub API on 28 Nov 2026. None are archived.

| # | Repo | Stars | Licence | Last push (UTC) | Gap filled · step |
|---|---|---|---|---|---|
| 1 | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | 118,564 | Apache-2.0 | 2026-11-29 | **Slop detector:** 62 deterministic rules plus `critique`/`audit` commands, with no LLM. Covers critic gate 2 in the plan. Works in Claude Code, Cursor, Codex |
| 2 | [ml-explore/mlx-lm](https://github.com/ml-explore/mlx-lm) | 7,791 | MIT | 2026-11-24 | **Mac-native LoRA** training and serving. It's the engine under Songe, and also usable directly for small critic/generator runs · training |
| 3 | [unslothai/unsloth](https://github.com/unslothai/unsloth) | 80,446 | Apache-2.0 | 2026-11-29 | **GPU LoRA/QLoRA** for Qwen3.5/3.8 on Modal. Already the plan's cited recipe source, so make it the trainer · training |
| 4 | [gepa-ai/gepa](https://github.com/gepa-ai/gepa) | 7,632 | MIT | 2026-11-21 | **Reflective prompt optimization.** Tune the critic prompt on Avi's picks before paying for any fine-tune · critic |
| 5 | [argilla-io/argilla](https://github.com/argilla-io/argilla) | 5,218 | Apache-2.0 | 2026-11-23 | **Picking UI** for blind pairwise choices, exportable as DPO datasets · human gate |
| 6 | [argilla-io/distilabel](https://github.com/argilla-io/distilabel) | 3,473 | Apache-2.0 | 2026-11-23 | **Synthetic data plus AI-feedback pipelines.** Generate briefs and candidates with DeepSeek, then label · Stage 2 generation |
| 7 | [GoogleChrome/lighthouse](https://github.com/GoogleChrome/lighthouse) | 31,229 | Apache-2.0 | 2026-11-25 | **Objective UI gates:** performance, best practices, SEO. Critic gate 1, run in CI on every branch |
| 8 | [dequelabs/axe-core](https://github.com/dequelabs/axe-core) | 7,910 | MPL-2.0 | 2026-11-25 | **Accessibility and contrast gate**, run inside the existing Playwright runs · critic gate 1 |
| 9 | [dagster-io/dagster](https://github.com/dagster-io/dagster) | 16,488 | Apache-2.0 | 2026-11-25 | **Asset-based orchestration** for ingest → filter → enrich → feed, with lineage. Fits the DDIA framing · Stages 1–9 |
| 10 | [OpenPipe/ART](https://github.com/OpenPipe/ART) | 10,875 | Apache-2.0 | 2026-11-28 | **GRPO for multi-step agents** ("on-the-job training"). This is round 3+ and the Granite trading agent, not week 1 · training |

Also checked and left out: [abi/screenshot-to-code](https://github.com/abi/screenshot-to-code) (81,483, MIT; a baseline generator for the bake-off), [garris/BackstopJS](https://github.com/garris/BackstopJS) (7,206, MIT; visual regression, but Playwright screenshots already cover it), [duckdb/duckdb](https://github.com/duckdb/duckdb) (43,467, MIT; local analytics over Parquet before ClickHouse), [stanfordnlp/dspy](https://github.com/stanfordnlp/dspy) (39,289, MIT; heavier than GEPA alone), and [tensorzero/tensorzero](https://github.com/tensorzero/tensorzero) (**archived** June 2026; don't use).

**Adopt now from this list:** Impeccable, Lighthouse, and axe-core, because they're free and ship critic gate 1–2 today. Argilla comes in week 3 with the bake-off picks. Dagster comes once there are more than 3 sources. Pick **either** Dagster or GitHub Actions cron, not both.

## 5. Keeping the scout running
Stars are Avi's cheapest taste signal for tools, much like X bookmarks are for design. Proposed weekly routine (not set up yet): search GitHub for `topic:lora local fine-tuning`, `ui critique`, `design taste`, and `ai slop` with recent pushes, plus Hugging Face trending and the X queries in [slm-design-loop.md §4.2](slm-design-loop.md). Diff the results against this file and send a 5-line use-or-skip list.
