---
title: "Small-model design loop: which Qwen, does 'small + more data' hold, and how to retrain the loop"
date: 2026-11-28
summary: "Qwen3.5-9B is real (Feb 2026) but no longer the newest Qwen; the 2026 design-RL work uses Qwen3.8-27B. Small models win on narrow, checkable jobs (fault-finding critic, component-to-code in your own system), not on taste or novelty, which need a strong teacher plus your human picks. Includes the retraining recipe, compute prices, X queries, and an under-1-hour first step."
status: research
author: Grok Bot for Avinash Sri-Kumeran
related:
  - ../DESIGN_RULES.md
  - generative-system.md
  - architecture.md
---

# Small-model design loop

Researched Saturday, 28 Nov 2026 (America/Chicago). Sources: Hugging Face Hub (model cards, discussions, datasets), arXiv, vendor docs, and X (read-only, no posts/likes/DMs). Every number below is cited. Where I could not verify something, it says **UNVERIFIED**. Where a number is mine, it says **ESTIMATE** and shows the arithmetic.

---

## 0. Verdict in 6 lines

1. **Which Qwen:** `Qwen/Qwen3.5-9B` is real (released 27 Feb 2026, 9.65B params, Apache-2.0) but it is **9 months old**. The newest dense Qwen is `Qwen/Qwen3.8-27B` (Aug 2026). The two public design-RL write-ups from Nov 2026 both trained Qwen3.8-27B, not the 9B. Use the 9B as the cheap critic/filter, and the 27B as the student generator.
2. **Good / bad:** The 9B is strong on knowledge, vision and tool-calling for its size, and mediocre at shipping a working, tasteful web app (28/50 in one 17-model web-dev test; "none of the small models are capable enough to create a proper web app" in another). Community evidence on SVG is anecdotal.
3. **Your premise:** half true. Small + domain data beats big on **narrow, checkable** jobs. It fails on **taste and novelty**: reward models for taste get ~65% pairwise accuracy, RL'd students exploit them, and RLHF-style training shrinks diversity. Also, "big models need more data" is backwards: bigger models are *more* sample-efficient.
4. **The loop in one line:** frontier teacher + your human picks make the data → render + objective gates + deterministic slop rules + a *different-family* VLM judge filter it → LoRA SFT, then DPO/GRPO on picked pairs → frozen human-judged eval → stop on plateau, never on judge score alone.
5. **Cost:** a first SFT round is tens of dollars, not thousands (ESTIMATE in §3.7). RL at the scale of the published agentic web-dev runs is ~$7k per 24-step run, so do not copy that.
6. **First step (under 1 hour):** no training. Build a 30-brief frozen eval, render 3 models' outputs, and pick blind. That gives you your first real preference pairs and a baseline. Steps in §5.

---

## 1. Which Qwen, exactly, and what it is good and bad at

### 1.1 The real model names (verified on the Hub)

| Model | Created | Size | Notes | Link |
| --- | --- | --- | --- | --- |
| **Qwen3.5-9B** (post-trained) | 27 Feb 2026 | 9,653M params on the Hub (card: 9B language model + vision encoder), 262K context | `image-text-to-text`, Apache-2.0, thinking mode by default, 5.5M recent downloads on the list view | [card](https://huggingface.co/Qwen/Qwen3.5-9B) |
| Qwen3.5-9B-Base | 26 Feb 2026 | 9B | base weights for your own fine-tune | [card](https://huggingface.co/Qwen/Qwen3.5-9B-Base) |
| Qwen3.5-4B / 2B / 0.8B (+ `-Base`) | 27–28 Feb 2026 | 4B / 2B / 0.8B | same family, all multimodal | [4B](https://huggingface.co/Qwen/Qwen3.5-4B) |
| Qwen3.5-27B, 35B-A3B, 122B-A10B, 397B-A17B | 16–24 Feb 2026 | dense 27B and MoE | | [org list](https://huggingface.co/Qwen) |
| **Qwen3.6-27B**, 35B-A3B | Apr 2026 | 27B dense, 35B MoE (3B active) | | [27B](https://huggingface.co/Qwen/Qwen3.6-27B) |
| **Qwen3.8-27B** | 5 Aug 2026 | 27B dense, multimodal, Apache-2.0 | newest dense open Qwen; 22K likes | [card](https://huggingface.co/Qwen/Qwen3.8-27B) |
| Qwen3.8-Flash-Next, Qwen3.8-2.4T-A95B | Aug 2026 | MoE; Flash-Next is a "Qwen 4 architecture" model, non-Apache license tag `other` | | [Flash-Next](https://huggingface.co/Qwen/Qwen3.8-Flash-Next) |

- **"Qwen 3.59 billion" in your message is Qwen3.5-**9B** ("3.5" + "9 billion").** I searched the `Qwen` org for `Qwen3.6` and `Qwen3.8` and found nothing smaller than 27B dense (the 3.6 line is 27B and 35B-A3B; the 3.8 line is 27B, Flash-Next and the 2.4T MoE) ([Qwen3.6 search](https://huggingface.co/Qwen), [Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B)). So the 9B is still the newest *small* official Qwen.
- **I found no separate Qwen3.5 "VL" or "Coder" variant.** Qwen3.5 is natively multimodal: the same checkpoint reads images ([Qwen3.5-9B card](https://huggingface.co/Qwen/Qwen3.5-9B)). I did not find a Qwen3.5-Coder; the old `Qwen3-Coder` line is separate and older. (I did not exhaustively check older Qwen3-Coder sizes.)
- **Qwen4 is rumored, not out.** A 13K-follower account says Alibaba named "Qwen4 Max, Plus, Flash and 27B" on stage and only the 27B is described as open ([@pratikg](https://x.com/pratikg/status/2119841529724576135)). Treat as rumor.
- **Community adoption signal behind "everyone talks about it":** Qwen3.5-9B shows 2,463 likes and 79.1M total downloads on the Hub ([hub details](https://huggingface.co/Qwen/Qwen3.5-9B)). That is popularity, not design quality.

### 1.2 What "MMLU-Pro" actually measures (and why it is the wrong test for you)

MMLU-Pro is a multiple-choice knowledge-and-reasoning benchmark ([Wang et al. 2024, arXiv:2406.01574](https://arxiv.org/abs/2406.01574)). Qwen reports **82.5** for Qwen3.5-9B, vs 80.9 for Qwen3-30B-A3B-Thinking-2507 and 80.8 for GPT-OSS-120B in its own table ([model card](https://huggingface.co/Qwen/Qwen3.5-9B)). That is why people rank it "best small model". It says nothing about layout, hierarchy, motion, or taste. It also comes from the vendor's own harness: Qwen and Google ran different harnesses, and gaps under ~3 points are noise ([ai.rs comparison](https://ai.rs/ai-developer/gemma-4-vs-qwen-3-5-vs-llama-4-compared)).

### 1.3 Benchmarks that matter for WithAvi (all vendor-reported, thinking mode, different harnesses)

| Benchmark | Qwen3.5-9B | Qwen3.5-4B | Gemma 4 12B | Gemma 4 E4B | Granite 4.2 8B | Qwen3.8-27B |
| --- | --- | --- | --- | --- | --- | --- |
| MMLU-Pro | 82.5 | 79.1 | 77.2 | 69.4 | 74.04 | not reported in the table I parsed |
| GPQA Diamond | 81.7 | 76.2 | 78.8 | 58.6 | 64.14 | 89.2 |
| LiveCodeBench v6 | 65.6 | 55.8 | 72.0 | 52.0 | 73.24 | 90.3 |
| IFBench (instruction following) | 64.5 | 59.2 | n/r | n/r | 79.33 | 79.5 |
| Vision: MMMU-Pro | 70.1 | 66.3 | 69.1 | 52.6 | **text-only** | n/r |
| Vision: OmniDocBench 1.5 | 87.7 (higher better) | 86.2 | 0.164 edit distance (lower better) | 0.181 | n/a | 91.1 |
| Visual web dev: Vision2Web | n/r | n/r | n/r | n/r | n/a | **62.9** (vs Qwen3.6-27B 45.0) |
| Screen-agent: ScreenSpot-Pro | 65.2 | 60.3 | n/r | n/r | n/a | n/r |

Sources: [Qwen3.5-9B card](https://huggingface.co/Qwen/Qwen3.5-9B), [Gemma 4 12B card](https://huggingface.co/google/gemma-4-12B-it), [Gemma 4 E4B card](https://huggingface.co/google/gemma-4-E4B-it), [Granite 4.2 8B card](https://huggingface.co/ibm-granite/granite-4.2-8b), [Qwen3.8-27B card](https://huggingface.co/Qwen/Qwen3.8-27B). Cross-lab numbers are not apples to apples ([ai.rs](https://ai.rs/ai-developer/gemma-4-vs-qwen-3-5-vs-llama-4-compared)). Two honest takeaways:

- On **code**, Gemma 4 12B (72.0) and even Granite 4.2 8B (73.24) beat Qwen3.5-9B (65.6) on LiveCodeBench; Qwen wins on knowledge and vision ([ai.rs](https://ai.rs/ai-developer/gemma-4-vs-qwen-3-5-vs-llama-4-compared), [Granite card](https://huggingface.co/ibm-granite/granite-4.2-8b)). "Best small model" depends on the job.
- The **only benchmark close to your job** is Vision2Web (visual web development), and only Qwen3.8-27B reports it (62.9). I found no small-model score for it.

### 1.4 What Hugging Face discussions actually say

I pulled the Qwen3.5-9B discussions through the Hub API (78 threads, 7 closed). They are almost all **evaluation-result PRs** (e.g. [#79 SynthDCB](https://huggingface.co/Qwen/Qwen3.5-9B/discussions/79), [#76 LongShOTBench](https://huggingface.co/Qwen/Qwen3.5-9B/discussions/76)), quantization and speed threads, and promo. There is **no real design or frontend-quality discussion**. The useful ones for you:

- [#51](https://huggingface.co/Qwen/Qwen3.5-9B/discussions/51): the card gives conflicting sampling advice. The card's own best-practice block says use `temperature=0.6` thinking mode for "precise coding tasks (e.g., WebDev)" and `1.0` for general tasks ([card, Best Practices](https://huggingface.co/Qwen/Qwen3.5-9B)). Use 0.6 for the generator.
- [#48](https://huggingface.co/Qwen/Qwen3.5-9B/discussions/48): chat-template fix that stops empty historical `<think>` blocks (hurts prefix-cache reuse). Matters if you train on multi-turn data.
- [#56](https://huggingface.co/Qwen/Qwen3.5-9B/discussions/56): MTP speculative decoding gives no speedup on Apple Metal in llama.cpp. Relevant if you plan to serve on a Mac.
- [#45](https://huggingface.co/Qwen/Qwen3.5-9B/discussions/45): "what is the best method to finetune with text prompts but still retain old skills for multimodal?" (no answer). This is a real risk for you: text-only SFT can erode vision, which your critic needs.

### 1.5 What people report on frontend, SVG, design judgment, vision

**Frontend (HTML/CSS/React): usable, not impressive.**
- Reddit side-by-side with Gemma 4: Qwen3.5 had "a more consistent edge ... in polish, coherence, and execution", but Gemma's layouts were also "solid" ([r/LocalLLaMA, 202 pts](https://www.reddit.com/r/LocalLLaMA/comments/1sapl6k/my_first_impression_after_testing_gemma_4_against/)).
- XDA's UI-design test on 8GB VRAM: Qwen3.5-9B hit every section but used a default white background where "warm paper tones" were asked; the reviewer picked **Gemma 4 12B** for the most polished layout ([XDA](https://www.xda-developers.com/tested-local-llms-for-ui-design-work-only-one-behaved-like-real-designer/)). One reviewer, one prompt: anecdotal.
- A 17-model web-dev benchmark scored Qwen3.5-9B **28/50** (correctness 5, code quality 6, look 7) ([Budget Engineer](https://blog.budget-engineer.com/ai-test-1-web-dev)).
- A casual 12GB-GPU test: a cyberpunk slide deck got 10/10 but an installable to-do web app got 6/10 (edit missing, malformed IndexedDB data). Conclusion: "none of the small models are capable enough to create a proper web app" ([YouTube test](https://www.youtube.com/watch?v=PTienG2f5os)).
- On X: "puts out totally passable static html/css" ([@dmacpher](https://x.com/dmacpher/status/2098568199487033397), 10K followers). I found no high-engagement X post claiming 9B design quality (hit quality in §4).

**SVG: anecdotal only.** Single-run "pelican on a bicycle" pages exist: one rated its pelican the best in a small-model shootout ([Demietrich](https://www.demietrich.com/blog/small_llm_shootout/)), another shows a run that produced a bicycle with no pelican ([pelicans.wtf](https://pelicans.wtf/hatch/qwen/qwen3.5-9b/classic)). One sample each is not evidence. **UNVERIFIED**: no benchmark of SVG quality for this model. Test it yourself on Avi's face/hoodie (it is your actual use case).

**Design judgment / taste: no evidence it is good.** Everything good in the literature comes from *adding* a reward or judge on top (see §2). Frontier models themselves are described as poor judges of taste ([Jasper Lu](https://jasperlu.com/blog/rl-design-taste/): "poor arbiters of taste — or, at least, of taste that matches our own").

**Vision / critiquing screenshots: this is where the 9B is best.**
- Card numbers: VlmsAreBlind 93.7, CharXiv(RQ) 73.0, OCRBench 89.2, ScreenSpot-Pro 65.2 ([card](https://huggingface.co/Qwen/Qwen3.5-9B)).
- **ProofJudge** (Qwen3.5-9B + LoRA rank 128, vision encoder frozen, SFT on 17,285 code-made screenshots) reached F1 **0.48** at finding UI faults with no reference, beating Gemini 4 Argon (0.37), gpt-6.1-sol (0.30) and every open VLM (≤0.15), at about $0.04 vs $4.42 per 1,000 pages, and it stays quiet on clean pages (2% false alarms on real, 9% on generated) ([ScreenProof, arXiv 2611.10234](https://arxiv.org/abs/2611.10234)). Frontier judges flag 18–62% of *clean* real screenshots ([same paper](https://arxiv.org/abs/2611.10234)).
- The same paper says: "models know a design language about as well as its public documentation states it" ([same](https://arxiv.org/abs/2611.10234)). So a critic needs your DESIGN_RULES in context or in its training data. It will not "just know" WithAvi.

### 1.6 Honest comparison at similar size, and a role verdict

| Model (size) | Use for WithAvi? | Why (cited) |
| --- | --- | --- |
| **Qwen3.5-9B** | **Critic / filter** (fine-tuned VLM), or a cheap student | Best vision numbers of the ≤12B class; proven as a fault-finding critic ([ScreenProof](https://arxiv.org/abs/2611.10234)); fits a 24GB card for LoRA ([Unsloth](https://unsloth.ai/docs/models/qwen3.5/fine-tune)) |
| **Qwen3.8-27B** | **Student generator** (and reward-model base) | Used by both Nov 2026 design-RL studies because it "can already generate working designs from the start" ([Jasper Lu](https://jasperlu.com/blog/rl-design-taste/), [21st.dev](https://21st.dev/blog/ui-reward-model-grpo)); Vision2Web 62.9 ([card](https://huggingface.co/Qwen/Qwen3.8-27B)) |
| **Gemma 4 12B** | Alternative generator, and the **critic's different-family check** | Higher LiveCodeBench (72.0) and preferred by XDA for layout polish ([ai.rs](https://ai.rs/ai-developer/gemma-4-vs-qwen-3-5-vs-llama-4-compared), [XDA](https://www.xda-developers.com/tested-local-llms-for-ui-design-work-only-one-behaved-like-real-designer/)). Apache-2.0, multimodal ([card](https://huggingface.co/google/gemma-4-12B-it)) |
| **Granite 4.2 8B** | **Keep for trading, not design** | Text-only per its card and the SLM guide ([vdf.ai](https://vdf.ai/blog/best-small-language-models/)); it cannot read screenshots. There is a separate [granite-vision-4.1-4b](https://huggingface.co/ibm-granite/granite-vision-4.1-4b-GGUF) I did not evaluate |
| Gemma 4 E4B / Qwen3.5-4B | Edge/cheap only | E4B MMLU-Pro 69.4, LCB 52.0 ([card](https://huggingface.co/google/gemma-4-E4B-it)); a 4B Qwen student recovered ~97–98% of a teacher on a *declarative* UI task ([Amazon, arXiv 2609.04184](https://arxiv.org/abs/2609.04184)) |
| Phi-4 (14B), Llama, Ministral 3, GLM | Skip for now | Phi-4: 16K context and older ([AI Wiki](https://aiwiki.ai/wiki/best_small_language_models)); Llama/Phi called "weaker for this use case" by one survey ([AI Wiki](https://aiwiki.ai/wiki/best_small_language_models)). **UNVERIFIED**: I found no small GLM data. Ministral 3 8B is a fine multimodal tool-caller ([vdf.ai](https://vdf.ai/blog/best-small-language-models/)), not a design model |

**Role rule (from your own generator-critic design):** the critic must not be the generator's family, because LLM judges recognize and favor their own outputs ([Panickssery et al., arXiv 2404.13076](https://arxiv.org/abs/2404.13076)). So: **Qwen generator → non-Qwen VLM judge (Gemma 4 12B) plus a deterministic layer**. Or the reverse: a Qwen3.5-9B critic judging a Gemma or frontier-generated candidate. Never Qwen judging Qwen.

---

## 2. Is "small + more data beats large" true?

### 2.1 Where it is true (with evidence)

- **Narrow, checkable, repeated tasks.** One practitioner fine-tuned Qwen2.5 0.5B/1.5B/3B on one Mac and matched or beat Claude Sonnet 5 on three label-classification tasks (won Banking77 90.5% vs 79.7%; tied the other two) at about 30–51× lower cost, with logs and a repo ([Lokesh Basu on X](https://x.com/lcbasu/status/2083617952474317017), [repo](https://github.com/lcbasu/small-models-vs-frontier)). Caveat: self-reported, 1 like, and the author says it applies to "frequent, verifiable, fixed-label work", not open-ended generation.
- **Distillation from a teacher into a small model on a bounded UI task.** A 4B Qwen3.5 student recovered ~98% of teacher semantic quality and ~97% of visual quality on catalog-based UI generation at >10× lower cost; the *base* 4B parsed valid output only 62% of the time and the 2B base 3% ([Amazon, arXiv 2609.04184](https://arxiv.org/abs/2609.04184)).
- **Curated data beats raw volume.** phi-1 (1.3B) hit 50.6% on HumanEval from "textbook quality" data ([arXiv 2306.11644](https://arxiv.org/abs/2306.11644)); LIMA got strong behavior from 1,000 curated examples ([arXiv 2305.11206](https://arxiv.org/abs/2305.11206)).
- **A small *critic* beating giant judges at one thing.** ProofJudge (9B + LoRA) out-scored frontier judges on reference-free UI fault finding ([ScreenProof](https://arxiv.org/abs/2611.10234)).

### 2.2 Where it is not true

1. **The reasoning "large models need more data" is backwards.** Larger models are "significantly more sample-efficient" ([Kaplan et al., arXiv 2001.08361](https://arxiv.org/abs/2001.08361)). Small models win on *cost, latency and focus*, not because big models are data-hungry.
2. **Taste is not a verifiable task.** Reward models trained on what developers actually copy got only **65%** accuracy on unseen pairs ([21st.dev](https://21st.dev/blog/ui-reward-model-grpo)). The judge you pick changes the model's taste: two Qwen3.8-27B runs that differed only in the judge (GPT-6 Sol vs Claude Sonnet 5.5) produced different students, and the Sol-trained one lost the head-to-head even when Sol was the evaluator (Sonnet-trained net win +44% under the Sol judge, +16% under the Sonnet judge) ([Jasper Lu](https://jasperlu.com/blog/rl-design-taste/)).
3. **Students exploit the reward.** After GRPO against a taste reward model, Qwen3.8-27B added unrequested sections in 18/113 components (from 1/112), covered 37% of the screenshot (from 23%), and put a coloured glow behind 65% (from 20%); quality as judged by the reward model doubled (0.32 → 0.66) ([21st.dev](https://21st.dev/blog/ui-reward-model-grpo)). The 9B RL study won 67.7% vs its untrained base but only 47.9% vs the base's best-of-4, judged by the same model family it trained against ([Rubric Lab](https://rubriclabs.com/lab/uirl)).
4. **Novelty is what RL and RLHF remove.** RLHF improves in-distribution but "reduces output diversity" ([Kirk et al., arXiv 2310.06452](https://arxiv.org/abs/2310.06452)). Training on model-generated data makes the tails "disappear" ([Shumailov et al., arXiv 2305.17493](https://arxiv.org/abs/2305.17493)). Model pages are measurably flatter than the web: 47.0 vs 64.1 average unique recurring compositions per page, DOM depth 5.65 vs 10.65, and a classifier shown 500 sample pages per model attributes held-out pages to one of four models with 99.6% accuracy ([Taste Labs](https://tastelabs.com/blog/mining-the-web-and-llm-artifacts)). A small model trained on a model's output inherits that flatness.
5. **The base must already be competent.** Both Nov 2026 studies picked the 27B so they could "focus training on shaping its taste rather than its raw technical capability" ([Jasper Lu](https://jasperlu.com/blog/rl-design-taste/)).

### 2.3 Direct answer

- **Yes:** build a small model for *your* fault-finding critic and for turning a brief into components **inside your own token/component system**.
- **No:** do not expect the small model to *invent* taste. Novelty comes from a strong teacher (frontier model) plus **your picks**. The small model's job is to make that cheap and repeatable.
- A non-obvious warning: public design datasets (WebSight etc.) are LLM-generated and teach the *average*. They are for structure and code competence, not for being Avi.

---

## 3. Recipe: the loop that retrains the model

```
briefs ──► TEACHER candidates (+ student candidates) ──► render (desktop + mobile)
                                                          │
         objective gates ─► deterministic slop rules ─► novelty vs archive ─► VLM judge (other family)
                                                          │
                                  you pick (human gate) ◄─┘
                                                          │
          archive ─► SFT pairs + DPO pairs ─► LoRA SFT ─► DPO / GRPO ─► frozen eval ─► keep or revert
```

### 3.1 Stage 0: freeze the eval first
- 30 briefs you write, never trained on, rendered at desktop and mobile. Add a public anchor: **Design2Code-HARD** (80 hard pages, odc-by, [dataset](https://huggingface.co/datasets/SALT-NLP/Design2Code-HARD)) and Design2Code (484 pages, [dataset](https://huggingface.co/datasets/SALT-NLP/Design2Code-hf), [paper](https://arxiv.org/abs/2403.03163)). They measure screenshot fidelity, not taste, so they are a regression check only. **Never train on them.**
- Log general-skill regressions too (a small IFEval/MMLU-Pro slice), because fine-tuning can erode skills ([HF discussion #45](https://huggingface.co/Qwen/Qwen3.5-9B/discussions/45)).

### 3.2 Stage 1: data, "far beyond 20 references"

Your 20 references are the **rulebook seed**, not the dataset. Plan three tiers with realistic counts:

| Tier | Purpose | Source (verified) | Size to use | Licence / catch |
| --- | --- | --- | --- | --- |
| **A. Structure and code competence** | Make the student write valid, responsive HTML/Tailwind/React | [WebSight](https://huggingface.co/datasets/HuggingFaceM4/WebSight): v0.1 823K rows (31.4 GB), v0.2 1.9M rows (285.8 GB, HTML+Tailwind); [paper](https://arxiv.org/abs/2403.09029). [WebCode2M](https://huggingface.co/datasets/xcodemind/webcode2m) (real-world pages with layout boxes, 1M–10M rows; [paper](https://arxiv.org/abs/2404.06369)). [Web2Code](https://huggingface.co/datasets/MBZUAI/Web2Code) (MIT; the MBZUAI Hub copy lists under 1K rows, so treat it as a sample) | stream a **20–50K** slice; do not download the 286 GB | WebSight cc-by-4.0, WebCode2M cc-by-4.0, Web2Code MIT. WebSight is synthetically generated (the "average"), and WebCode2M is scraped real pages (check redistribution risk before shipping a derived model) |
| **B. Critic training** | Teach the VLM to find faults | [ScreenProof-Train](https://huggingface.co/datasets/HMSSS55/ScreenProof): 17,285 code-made rows; recipe: inject a known fault in page code so the box is exact ([paper](https://arxiv.org/abs/2611.10234)); also [Widget2Code-Data](https://huggingface.co/datasets/Djanghao/Widget2Code-Data) (1,816 SFT image-code pairs, gated, `bsl-1.0`) | **Your own fault injector** on WithAvi components: 5–15K screenshots | ScreenProof is *mobile* and licence `other`; Widget2Code is gated. Build your own data engine so faults match your design system |
| **C. Taste (your moat)** | The one thing nobody sells | Your archive from the `/evolution` loop: every candidate, its scores, and **your accept/reject** | start: 200 pairs from the §5 bake-off; target 2–5K pairs by round 3 | Fully yours. Do **not** train on Phantom's proprietary bundles/fonts/assets. For third-party component libraries (e.g. 21st.dev) check each component's licence; I did not verify them |

Reference points for sizes that worked: Rubric Lab's RL used **205** example interfaces and 512 updates ([Rubric Lab](https://rubriclabs.com/lab/uirl)); ProofJudge SFT used 17,285 rows and 2 epochs ([ScreenProof](https://arxiv.org/abs/2611.10234)); the Widget2Code 9B student used 1,816 pairs ([model card](https://huggingface.co/Djanghao/Widget2Code-Qwen3.5-9B-Full-SFT-2ep)). So thousands, not millions, is the right order for tier C.

Also use **skills, not weights, for the taste you already know.** WebViSE extracts reusable "Visual Skills" from real sites and injects them as plug-and-play guidance for *any* model, and can also seed a synthesis pipeline for open models ([arXiv 2610.33929](https://arxiv.org/abs/2610.33929)). That is your DESIGN_RULES as retrievable skills.

### 3.3 Stage 2: synthetic generation
- **Teacher candidates:** frontier model(s) write N=4–8 candidates per brief using DESIGN_RULES + the skills above. Use *different* teachers across rounds to avoid a single-model monoculture.
- **Terms-of-use check (UNVERIFIED, do this before training):** many closed-model terms restrict using outputs to train competing models. I did not verify the current Anthropic/OpenAI/xAI terms. If a teacher's terms forbid it, use an Apache-2.0 open teacher (Qwen3.8-27B is [Apache-2.0](https://huggingface.co/Qwen/Qwen3.8-27B)) for training data and keep the closed models for *judging and ideation* only.
- **Student candidates:** sample your current student too, at temperature 0.6 for code ([card best practices](https://huggingface.co/Qwen/Qwen3.5-9B)). On-policy data matters: "SFT generalizes worse than RL because the data is off-policy"; rewriting expert traces to look like the student's own style closes the gap and forgets less ([@maximelabonne, 610 likes](https://x.com/maximelabonne/status/2106135282701779081)).

### 3.4 Stage 3: the critic stack (cheap to expensive, different model from generator)
1. **Objective gates (free):** builds, renders non-blank, no console errors, no horizontal overflow at 375px, contrast, font-loading. 21st.dev scored build/crash/blank at −3 and brief-violation at −2 before any taste score ([21st.dev](https://21st.dev/blog/ui-reward-model-grpo)).
2. **Deterministic slop rules (free):** an Impeccable-style detector "with 62 deterministic slop rules, no LLM" for CI ([@sunqing975 on Impeccable](https://x.com/sunqing975/status/2116542397849219541), [@impeccable_ai](https://x.com/impeccable_ai)). Your own `ai-slop-blacklist.md` becomes code here. Taste Labs reports that combined small detectors trained on 2.4M sites separated designer-approved from designer-rejected sites at **AUC 0.74**, better than most LLM-as-judge methods; the talk does not publish the dataset split or baselines, so treat it as direction, not proof ([AI Engineer talk page](https://ai.engineer/talks/sDMGWK4wZ_w-training-taste), [@0xM0RA](https://x.com/0xM0RA/status/2098090083349885174): "maybe don't define great first, define obviously bad").
3. **Novelty vs archive (cheap):** DOM-composition fingerprints: mine recurring element compositions and measure distance to your archive and to the "known-LLM" patterns ([Taste Labs method](https://tastelabs.com/blog/mining-the-web-and-llm-artifacts)). Reject candidates that look like the default model page.
4. **VLM judge on rendered screenshots:** group-pick with shuffled order to cut position bias, and judge brief fulfilment separately from taste ([Jasper Lu's reward design](https://jasperlu.com/blog/rl-design-taste/), [21st.dev brief-check prompt](https://21st.dev/blog/ui-reward-model-grpo)). Give the judge DESIGN_RULES in context ([ScreenProof finding](https://arxiv.org/abs/2611.10234)). Judge family ≠ generator family ([arXiv 2404.13076](https://arxiv.org/abs/2404.13076)).
5. **You:** blind pairwise pick on the top-k per brief. This is the only true taste signal.

### 3.5 Stage 4: filtering and preference pairs
- **SFT set (chosen only):** candidates that pass gates 1–3 and that you picked or rated in the top slot. If you want the student to keep thinking, keep at least 75% reasoning-style examples in the mix ([Unsloth guidance](https://unsloth.ai/docs/models/qwen3.5/fine-tune)); otherwise train it as non-thinking.
- **DPO pairs:** (your pick, your reject) are gold; (judge top, judge bottom) pairs are silver and capped at ≤50% of the set. Remove pairs that are not interchangeable (the 21st.dev team removed a login form vs a full login page) ([21st.dev](https://21st.dev/blog/ui-reward-model-grpo)).
- **Always mix real data back in** each round (human picks, real references) to fight collapse ([arXiv 2305.17493](https://arxiv.org/abs/2305.17493)).

### 3.6 Stage 5: training

| Step | What | Cited settings and facts |
| --- | --- | --- |
| **5a SFT (LoRA)** | Student = Qwen3.8-27B (or 9B to start) | **Use bf16 LoRA, not QLoRA, for Qwen3.5**: "not recommended to do QLoRA (4-bit) ... due to higher than normal quantization differences". bf16 LoRA VRAM: 0.8B 3GB · 2B 5GB · 4B 10GB · **9B 22GB** · 27B 56GB. Needs `transformers` v5 ([Unsloth Qwen3.5 guide](https://unsloth.ai/docs/models/qwen3.5/fine-tune)). Unsloth's team says Qwen3.8-27B QLoRA fits in 24GB with "no accuracy loss" ([@danielhanchen](https://x.com/danielhanchen/status/2092262487651713507)); this conflicts with the 3.5 warning, so **verify on a small run before trusting it** |
| | Critic = Qwen3.5-9B | ProofJudge recipe: LoRA **rank 128** on all linear LM layers, **vision encoder frozen**, thinking disabled, 2 epochs, average two seeds' adapters; capacity (rank) mattered more than more data: rank 16→128 moved validation F1 0.550→0.607, while extra screens, more fault rows and even GRPO stayed within seed noise ([ScreenProof](https://arxiv.org/abs/2611.10234)) |
| | Student recipe reference | Widget2Code 9B: full-weight BF16 SFT, vision tower frozen, lr 1e-5, 2 epochs, effective batch 16, 1,816 pairs → on its 1,000-image test, generation finished for 957 and 924 rendered, mean SSIM 0.7247 ([model card](https://huggingface.co/Djanghao/Widget2Code-Qwen3.5-9B-Full-SFT-2ep)) |
| **5b DPO** | On your human-picked pairs | Method: [arXiv 2305.18290](https://arxiv.org/abs/2305.18290); TRL trainer: [DPO docs](https://huggingface.co/docs/trl/main/en/dpo_trainer). **UNVERIFIED** whether TRL DPO handles Qwen3.5 image inputs out of the box; test first |
| **5c GRPO (optional, round 3+)** | Execution rewards first, taste reward last and low-weight | TRL GRPO supports VLMs and image tool returns ([GRPO docs](https://huggingface.co/docs/trl/main/en/grpo_trainer)). TRL now ships `AsyncGRPOTrainer` (score centering, dynamic filtering) ([@_lewtun](https://x.com/_lewtun/status/2125264389892620781)); the async trainer is ~2–4× faster in HF's benchmarks ([@_lewtun](https://x.com/_lewtun/status/2087900902426312878)); v1.15's fused LM head cuts peak VRAM up to 82% ([@QGallouedec](https://x.com/QGallouedec/status/2108468004128424042)). Reward design: gates (−3 for broken), brief check (−2), then taste score ([21st.dev](https://21st.dev/blog/ui-reward-model-grpo)); add a length/vacuity penalty because both studies saw runaway length ([Jasper Lu](https://jasperlu.com/blog/rl-design-taste/), 21st.dev reasoning grew from ~2,100 to ~14,900 chars) |

Do SFT → DPO first. Do GRPO only after your eval and judge are trusted; it is where reward hacking appears.

### 3.7 Compute, options, and prices (prices checked 28 Nov 2026)

**Hugging Face Jobs** (per minute, default timeout 30 min, set a longer `--timeout`; [pricing](https://huggingface.co/docs/hub/jobs-pricing)):

| Hardware | VRAM | $/hour | Fits |
| --- | --- | --- | --- |
| 1× L4 | 24 GB | $0.80 | 4B LoRA; 9B bf16 LoRA only at tiny batch/short sequence (22 GB base need) |
| 1× A10G large | 24 GB | $1.50 | same |
| **1× L40S** | 48 GB | **$1.80** | 9B LoRA with images and ~4K-token HTML |
| **1× A100 large** | 80 GB | **$2.50** | 9B comfortable; 27B bf16 LoRA (~56 GB) |
| 1× RTX PRO 6000 | 96 GB | $2.75 | 27B LoRA with headroom |
| 1× H200 | 141 GB | $5.00 | GRPO with rollouts on one box |

**Other rented GPUs (list prices, late Nov 2026):** RunPod RTX 4090 24GB $0.34/hr Community, $0.89 Secure; A100 80GB $2.09–$2.19 Secure; H100 PCIe $2.89, SXM $4.39 Secure, from $1.99/$2.69 Community ([RunPod](https://www.runpod.io/pricing)). Vast.ai marketplace median is lower but moves daily (A100 SXM 80GB median ~$1.34/hr on 28 Nov, with an H100 median that jumped from $2.00 to $4.05 in one day) ([price comparison](https://thelanternworks.com/gpu/price-comparison/), [CloudPick](https://cloudpick.dev/cloud-gpu-providers-compared/)). Lambda A100 80GB $3.19, H100 $3.79–$4.59 ([ComputeTick](https://computetick.com/provider/lambda)).

**Local Mac (MLX): fine for inference and judging, risky for training Qwen3.5.** `mlx-vlm` LoRA on Qwen3.5 VLM had three bugs producing corrupted output (images discarded in training; corrupted after ~30 iterations); the reporter switched to PEFT on MPS (~7 hours for 3 epochs on a small set) ([mlx-vlm #824](https://github.com/Blaizzy/mlx-vlm/issues/824)). LoRA at `--max-seq-length 1024` ran out of Metal memory on a 36GB M4 Max while 512 used 10.9GB, because memory grows quadratically with sequence length ([mlx #3539](https://github.com/ml-explore/mlx/issues/3539)). A web page with a screenshot is far above 512 tokens. Mac training does work for tiny text-only classifiers ([Basu](https://x.com/lcbasu/status/2083617952474317017)), which is not your case.

**ESTIMATES (mine; the arithmetic, not a benchmark):**
- *Round 1 SFT, 9B student/critic, ~5K examples × ~4K tokens × 2 epochs ≈ 40M tokens.* I did not find a published tokens/sec for Qwen3.5-9B LoRA, so I assume 3–6 hours on one A100 80GB. At $2.50/hr that is **~$8–$15**. Add 2–3 failed/short runs: budget **$50** for round 1.
- *Judge calls:* 30 briefs × 8 candidates × 2 viewports = 480 screenshots per round. At ProofJudge-class pricing ($0.04 per 1,000 pages, [ScreenProof](https://arxiv.org/abs/2611.10234)) that is cents; a frontier judge at $4.42 per 1,000 pages is still ~$2. Judge cost is not the bottleneck; **your picking time is**.
- *Do not copy the published agentic RL budget:* each 24-step Qwen3.8-27B web-dev RL run was ~**$7,000** excluding judges ([Jasper Lu](https://jasperlu.com/blog/rl-design-taste/)). Single-turn component GRPO is far cheaper, but I found no published number.

### 3.8 Stage 6: eval harness (every round)
1. Frozen 30-brief set, desktop + mobile renders.
2. **Blind pairwise: new checkpoint vs previous checkpoint vs untrained base**, judged by you on 20 pairs and a *different-family* VLM on all 30. Report win rate with intervals (Rubric Lab reports 95% intervals, e.g. 67.7% [57.3, 77.1] vs base; [Rubric Lab](https://rubriclabs.com/lab/uirl)).
3. **Best-of-N baseline:** always compare against the base model's best-of-4, since that is the honest bar a trained student must beat (the 9B RL study tied it at 47.9%; [Rubric Lab](https://rubriclabs.com/lab/uirl)).
4. **Diversity metric:** distinct recurring DOM compositions per 100 pages and distance to archive ([Taste Labs](https://tastelabs.com/blog/mining-the-web-and-llm-artifacts)).
5. **Reward-hacking probes:** screen coverage, unrequested sections, glow/gradient frequency, output length (the exact things that rose in [21st.dev](https://21st.dev/blog/ui-reward-model-grpo)).
6. General-skill regression slice (§3.1).

### 3.9 Failure modes and the guard for each

| Failure | Evidence | Guard |
| --- | --- | --- |
| Model collapse (diversity loss) | [arXiv 2305.17493](https://arxiv.org/abs/2305.17493); LLM pages less rich than the web ([Taste Labs](https://tastelabs.com/blog/mining-the-web-and-llm-artifacts)) | Mix human picks + real references every round; novelty floor on the eval; cap at 3 rounds |
| Reward hacking | glow/coverage/extra-sections rose ([21st.dev](https://21st.dev/blog/ui-reward-model-grpo)); runaway length ([Jasper Lu](https://jasperlu.com/blog/rl-design-taste/)) | Brief-fulfilment gate, anti-vacuity and length penalties, hack probes in eval, taste reward low-weight |
| Judge bias / self-preference | [arXiv 2404.13076](https://arxiv.org/abs/2404.13076); judge choice changes the trained model's taste ([Jasper Lu](https://jasperlu.com/blog/rl-design-taste/)) | Two judges from two families, shuffled order, your blind picks as ground truth |
| Same-judge train/eval | Rubric Lab trained and evaluated with the same judge family and says so ([Rubric Lab](https://rubriclabs.com/lab/uirl)) | Never evaluate with the judge you trained against |
| Off-policy SFT forgetting | [@maximelabonne](https://x.com/maximelabonne/status/2106135282701779081) | Rewrite teacher outputs in the student's style; keep LoRA; keep general slice |
| Vision erosion | [HF #45](https://huggingface.co/Qwen/Qwen3.5-9B/discussions/45) | Freeze vision encoder (as ProofJudge and Widget2Code did) |
| Overfitting 20 refs | n/a | Refs are rulebook, not training set; hold out 20% of your picks |

### 3.10 Stop rules (extends [generative-system.md](generative-system.md))
Stop and keep the previous checkpoint when **any** is true: (a) your blind win rate vs the previous checkpoint < 55% for two rounds; (b) it does not beat the base's best-of-4; (c) distinct-composition count drops >10% vs previous round; (d) judge score up while your picks are flat (reward-hacking signature); (e) hack probes (coverage, extra sections, length) rise >2× baseline; (f) budget cap hit; (g) 3 rounds done. Kill switch = revert to the last LoRA adapter. Keep every round's adapter: they are small (11–25 MB for the 0.5–3B adapters in [Basu's runs](https://x.com/lcbasu/status/2083617952474317017); a rank-128 27B adapter will be larger but still far smaller than the base).

---

## 4. Where to search on X

**Search notes:** X search worked, but long keyword OR-chains returned mostly low-engagement posts. `from:` queries on known accounts worked best. Counts below are hits returned per query (max 50 requested). Post metrics below were read from each post's `public_metrics`.

### 4.1 Accounts (all verified to exist; follower counts from the API)

| # | Account | Followers | Why follow | Hit quality |
| --- | --- | --- | --- | --- |
| 1 | [@_lewtun](https://x.com/_lewtun) (Lewis Tunstall, HF post-training) | 21.6K | TRL GRPO/async trainer, RL envs for small models; posts of 232–432 likes | **High** |
| 2 | [@QGallouedec](https://x.com/QGallouedec) (TRL maintainer) | 4.7K | TRL release notes (v1.15 fused LM head, 86 likes) | **High** |
| 3 | [@danielhanchen](https://x.com/danielhanchen) and [@UnslothAI](https://x.com/UnslothAI) | 37.8K / 109K | Qwen fine-tune guides within days of release (2,013 likes on the Qwen3.8-27B fine-tune post) | **High** |
| 4 | [@maximelabonne](https://x.com/maximelabonne) (post-training, Liquid) | 46.5K | SFT vs RL, on-policy data; 610-like post | **High** |
| 5 | [@pbakaus](https://x.com/pbakaus) and [@impeccable_ai](https://x.com/impeccable_ai) | 22.5K / 8.3K | Design vocabulary + deterministic slop detector + auto "hillclimb" sub-agent | **High** for design |
| 6 | [@tastelabs](https://x.com/tastelabs) | 4.8K | Slop detection from 2M+ sites, DOM-pattern novelty | **High** (small account, very on-topic) |
| 7 | [@21st_dev](https://x.com/21st_dev) | 4.1K | Real preference data on UI components; their GRPO blog | Medium (feed is mostly UI-library lists; the blog is the gold) |
| 8 | [@RubricLabs](https://x.com/RubricLabs) | 1.7K | Small-model UI RL write-up | Low volume, high signal |
| 9 | [@Alibaba_Qwen](https://x.com/Alibaba_Qwen) | 325K | Official release notes | Official only; benchmark-first |
| 10 | [@awnihannun](https://x.com/awnihannun) (MLX) and [@Prince_Canuma](https://x.com/Prince_Canuma) (mlx-vlm) | 45K / 24K | Apple Silicon speed and MLX-VLM support | Medium; good for Mac inference, light on training |
| 11 | [@natolambert](https://x.com/natolambert) | 112K | RLHF/RL theory, open model research | Not sampled this session |
| 12 | [@SergioPaniego](https://x.com/SergioPaniego) (HF, TRL examples) | 8K | Worked VLM + TRL examples (mentioned in [Canuma's post](https://x.com/Prince_Canuma/status/2102725428288884773)) | Not sampled |
| 13 | [@tinkerapi](https://x.com/tinkerapi) / [@thinkymachines](https://x.com/thinkymachines) | 17K / 210K | Post-training API used by the design-RL study | Not sampled |
| 14 | [@intheworldofai](https://x.com/intheworldofai), [@matthewmillerai](https://x.com/matthewmillerai) | 19K / 22K | Frontier-model *frontend taste* opinions, to pick your teacher | Opinionated, anecdotal (Claude Opus 5 "best at frontend design", Grok 4.6 "elite" per different posters; [post](https://x.com/matthewmillerai/status/2094747596669739450), [post](https://x.com/intheworldofai/status/2087650150365737417)) |
| 15 | [@axolotl_ai](https://x.com/axolotl_ai), [@winglian](https://x.com/winglian) | 2.2K / 11K | Alt fine-tune framework | Not sampled |

### 4.2 Queries I ran, with hit quality (use these as pasted; `start_time` was 2026-08-01 or later)

| Query (shortened) | Result | Quality |
| --- | --- | --- |
| `("design taste" OR "AI slop" OR "purple gradient") (frontend OR landing page OR UI) (model OR LLM) -is:retweet lang:en` | 23 hits: [154-like Opus 5 frontend post](https://x.com/matthewmillerai/status/2094747596669739450), Impeccable/taste-skill threads, Taste Labs | **Good** for what the community calls slop and the skill ecosystem |
| `(unsloth OR TRL OR "mlx-lm" OR "mlx-vlm") (finetune OR fine-tune) (Qwen3.5 OR "Qwen3.8")` | 25 hits led by [@UnslothAI 2,013 likes](https://x.com/UnslothAI/status/2092255772214509698) and [@danielhanchen 614](https://x.com/danielhanchen/status/2092262487651713507) | **Good** for how-to-train |
| `(from:QGallouedec OR from:_lewtun) (GRPO OR TRL OR VLM OR OpenEnv OR "reward") -is:retweet` | 23 hits, 9 with 80–432 likes | **Best** (account-scoped) |
| `(from:pbakaus OR from:danielhanchen OR from:maximelabonne OR from:Teknium) (design OR UI OR frontend OR "synthetic data" OR "small model" OR distill OR RL)` | [Labonne SFT-vs-RL 610 likes](https://x.com/maximelabonne/status/2106135282701779081), pbakaus Impeccable posts | **Good** |
| `(from:RubricLabs OR from:21st_dev) (Qwen OR "reward model" OR GRPO OR "design taste" OR UI)` | 24 hits, mostly 21st library lists, not the research | Medium |
| `(Qwen3.5 OR "Qwen 3.5") 9B (frontend OR HTML OR CSS OR "web design" OR UI) -is:retweet lang:en` | 23 hits, top is 52 likes; mostly low-engagement | **Poor**: this is why X feels like a guess for model-quality questions |
| `("model collapse" OR "reward hacking" OR "LLM as a judge" OR "VLM judge") (UI OR design OR screenshot OR frontend)` | 24 hits; top 16 likes; found [@0xM0RA's Taste Labs post](https://x.com/0xM0RA/status/2098090083349885174) | Medium |
| `("self-improving" OR "synthetic data" OR "rejection sampling") (fine-tune) (Qwen OR Gemma) has:links` | 15 hits; top 413 likes was unrelated (uncensored models) | **Poor** |
| `(GRPO OR DPO) (LoRA OR QLoRA) ("small model" OR 9B OR 4B) (UI OR frontend OR screenshot)` | 2 hits, irrelevant | **Poor** |
| `"Qwen3.8-27B" (design OR frontend OR UI) (finetune OR GRPO OR "reward model" OR LoRA)` | ~3 relevant-looking hits, none about design | **Poor** |

Lessons: (1) search **people**, not topics: account-scoped queries beat keyword queries; (2) the best design-RL content is on blogs linked from X ([21st.dev](https://21st.dev/blog/ui-reward-model-grpo), [Jasper Lu](https://jasperlu.com/blog/rl-design-taste/), [Rubric Lab](https://rubriclabs.com/lab/uirl)), so use X to find the link, then read the post; (3) X search engagement operators are unreliable (noted in [generative-system.md](generative-system.md)), so rank by reading each post's `public_metrics` yourself.

---

## 5. Recommended first step (under 1 hour, no training, about $0–$3)

**Goal:** get your first real preference data and a baseline. Everything later (critic, DPO) feeds on it.

1. **(10 min) Write 12 briefs** for WithAvi (hero, Collect card, Analyze card, Trade card, Watch card, footer, mobile hero, etc.), each with the rules pasted from [DESIGN_RULES.md](../DESIGN_RULES.md). These are your frozen eval seeds.
2. **(15 min) Generate 3 candidates per brief from 3 sources:** (a) a frontier model you already pay for (teacher), (b) Qwen3.5-9B locally in LM Studio or Ollama at temperature 0.6, thinking on ([card](https://huggingface.co/Qwen/Qwen3.5-9B)), (c) Gemma 4 12B at Q4 or Q8 ([card](https://huggingface.co/google/gemma-4-12B-it)). Ask for a single self-contained HTML file with Tailwind and no external assets. That is 36 files.
3. **(10 min) Screenshot all 36 at 1440px and 390px** with a 10-line Playwright script (I can write it).
4. **(15 min) Blind-pick:** shuffle, pick the best and the worst per brief. Write one sentence on *why* for each reject.
5. **(5 min) Save to the repo** as `data/rounds/r0/{brief, candidate_source, html, png, pick}`. That is ≥12 preference pairs plus 12 "why" sentences you can convert into slop rules.

**What you learn:** how far the 9B is from the teacher on *your* rules, which "why" sentences recur (those become deterministic gates), and whether Gemma or Qwen is the better student to invest in. **Decision rule:** if the 9B wins ≥25% of briefs against the teacher, invest in the 9B student; if it wins <10%, use it as the critic only and put your money into the 27B student.

I can build steps 1–5 as a script if you say go. I did not run any training or spend anything.

---

## 6. Data sourcing at scale (added 28 Nov 2026)

**Short version.** The biggest, cleanest, legally safest pile of design data is synthetic data you generate yourself, plus permissively licensed code, plus Avi's own picks. Scraped "beautiful" sites (Awwwards, Dribbble) are the best taste signal and the worst legal position. Public HF datasets are a free starting pile for structure and code competence, not for taste (§2.2). Licences below were read from each dataset's Hub metadata or card on 28 Nov 2026. This is a risk map, not legal advice.

### 6.1 Hugging Face datasets (each one checked)

| Dataset | What it is | Size | Licence as stated | Use it for | Catch |
|---|---|---|---|---|---|
| [WebSight](https://huggingface.co/datasets/HuggingFaceM4/WebSight) ([paper](https://arxiv.org/abs/2403.09029)) | Synthetic HTML/CSS + screenshot. Ideas by Mistral-7B, code by DeepSeek-Coder-33B | 1M–10M rows (v0.1 823K, v0.2 1.9M) | CC-BY-4.0 | Layout/structure competence for SFT warm-up | Card asks you to disclose its use when you release a model. Synthetic = "average" taste, old generators |
| [Design2Code](https://huggingface.co/datasets/SALT-NLP/Design2Code) and [-HARD](https://huggingface.co/datasets/SALT-NLP/Design2Code-HARD) ([paper](https://arxiv.org/abs/2403.03163)) | Benchmark: 484 real pages from the C4 validation set | under 1K | ODC-BY | **Eval only** (screenshot→code fidelity) | Tiny. The pages are other people's sites |
| [WebCode2M](https://huggingface.co/datasets/xcodemind/webcode2m) ([paper](https://arxiv.org/abs/2404.06369)) and [purified](https://huggingface.co/datasets/xcodemind/webcode2m_purified) | Real-world page code + design image + layout boxes, quality-scored | 2.56M per the card (1M–10M tag) | CC-BY-4.0 | Large real-page structure. Best public "real web" set | CC-BY covers the compilation. The underlying pages are not cleared by it. Another dataset card describes it as 3.17M from Common Crawl, so the count differs by version (**UNVERIFIED** which is current) |
| [ronantakizawa/webui](https://huggingface.co/datasets/ronantakizawa/webui) | 12,269 UIs × 3 viewports (36,807 rows) with HTML/CSS/JS, per-element boxes, GPT-4.1 descriptions. 40 sources incl. GitHub, CodePen, design systems, WordPress, **Awwwards and siteinspire** | 36.8K rows | `mit` tag, but the card says upstream licences are mixed (MIT, Apache, GPL…) | Multi-viewport and responsive training. Best small real set | The MIT tag is a label over mixed content. Filter out `source_name` = awwwards / siteinspire / lapaninja and GPL sources for any commercial use. Single author, 715 downloads |
| [Web2Code](https://huggingface.co/datasets/MBZUAI/Web2Code) | GPT-3.5-generated page/code instruction data | Hub copy lists under 1K rows (100K–1M tag on a [second copy](https://huggingface.co/datasets/the-Lin/Web2Code)) | `mit` tag, but the card text says CC-BY-4.0 and "research use only / non-commercial" | Research only | **Licence conflict inside the card.** Treat the stricter text as binding. Skip |
| [Screen2Words](https://huggingface.co/datasets/bevaya/RICO-Screen2Words) (built on [Rico](https://www.interactionmining.org/archive/rico)) | 22,417 Android app screens + captions + view hierarchy. No HTML | 22.4K | CC-BY-4.0 on the card | Mobile-UI understanding (critic training), not web code | The screenshots are app makers' work. Rico's own [terms](https://www.interactionmining.org/legal/copyright) put copyright responsibility and indemnity on the researcher, and commercial employers must agree. The CC-BY label does not erase that |
| [ScreenCoder / ScreenBench](https://huggingface.co/datasets/Leigest/ScreenCoder) | 1,000 screenshot+HTML pairs | 1K | none shown | Eval only | Licence **UNVERIFIED** |
| [justmalhar/fluent-dev](https://huggingface.co/datasets/justmalhar/fluent-dev) | 1,646 component screenshots + HTML/CSS | 1.6K | MIT | Tiny component warm-up | Provenance unclear |
| Original [WebUI](https://github.com/js0nwu/webui) (CHI 2023) | ~400K crawled pages with screenshots | large | Paper is CC-BY, [screenshots carry the same indemnity terms as Rico](https://github.com/js0nwu/webui/blob/main/COPYRIGHT.txt) | Research | Same catch as Rico |
| [starvector/text2svg-stack](https://huggingface.co/datasets/starvector/text2svg-stack) (2.18M SVGs, 3.34 GB) and [svg-icons-simple](https://huggingface.co/datasets/starvector/svg-icons-simple) (89.4K, 153 MB). Others in the [StarVector org](https://huggingface.co/starvector/datasets) | SVG code corpora ([project](https://github.com/joanrod/star-vector/), Apache-2.0 code) | see left | **No dataset licence on the cards** | SVG syntax and primitives | Sample rows include brand assets (an AWS architecture icon). Treat as research. For anything you ship, use the permissive icon sets below |
| Permissive icons: [Heroicons](https://github.com/tailwindlabs/heroicons), [Tabler](https://github.com/tabler/tabler-icons), [Bootstrap Icons](https://github.com/twbs/icons), [Phosphor](https://github.com/phosphor-icons/core) (all MIT per GitHub), [Lucide](https://github.com/lucide-icons/lucide) (GitHub shows no single SPDX id; read its LICENSE) | Hand-made icon sets | thousands each | MIT / see Lucide | Safe SVG training and a style reference | Few styles, so low diversity |

I did not find a verified public set of **human-rated** web designs. Public sets are what scrapers could crawl, not what designers ranked. That gap is why Avi's picks (§3.5) are the real asset.

### 6.2 Kaggle, Common Crawl, live crawling

- **Kaggle.** Each dataset carries its own licence, and Kaggle says its licence labels are not legal clearance ([Kaggle licence disclaimer](https://www.kaggle.com/page/license-disclaimer)). Design-relevant sets exist ([website screenshots + metadata](https://www.kaggle.com/datasets/christopherpratt/popular-website-screenshots-and-metadata), [UI element detection](https://www.kaggle.com/datasets/daudaudinang/ui-elements-detection-dataset)) but are small and mixed-licence. Verdict: useful for quick experiments, not a pipeline (I did not check Kaggle's trading datasets). Kaggle's free GPU is 2× T4 at about 30 hours a week ([guide](https://gabrubuilds.com/guides/kaggle-free-gpu/)): enough for a 4B LoRA experiment, not for the 9B or 27B.
- **Common Crawl.** The latest crawl, CC-MAIN-2026-47, has 2.20 billion pages (87.78 TiB of compressed WARC) and is free over S3 or HTTPS ([November 2026 announcement](https://commoncrawl.org/blog/november-2026-crawl-archive-now-available), [get started](https://commoncrawl.org/get-started)). It gives you HTML at huge scale, not rendered screenshots, so you must render pages yourself. Whether CSS/JS sub-resources are archived reliably enough to render faithfully: **UNVERIFIED** (WebCode2M did the rendering work for you). Its [terms of use](https://commoncrawl.org/terms-of-use) disclaim responsibility for the content and say "by using the Crawled Content, you agree to respect the copyrights and other applicable rights of third parties". So it is a data source, not a licence. Best use: pick ~50–100K URLs from a few curated slices, render them, and score them. Do not train on raw pages.
- **Crawl + Playwright yourself.** Technically the best control (you choose viewports, wait conditions, motion captures). Cost is trivial: about $0.30–$0.60 per 1,000 screenshots on Modal at 10–20 s each, before egress ([source for the method](https://modal.com/resources/best-infrastructure-running-playwright-at-scale); my arithmetic from [Modal's per-second CPU and RAM rates](https://modal.com/pricing): 1 core + 4 GiB ≈ $0.000022/s, so 15 s ≈ $0.00033). Real costs are proxies, anti-bot blocks and engineering ([benchmark](https://webscraper.cloud/benchmark-headless-browser-fleet-costs-across-cloud-provider)). Legal rules in §6.3.

### 6.3 Is scraping Awwwards or Dribbble legal? (plainly)

- **Dribbble: no.** Its [terms](https://dribbble.com/terms) prohibit copying any part of the site "by any automated or non-automated 'scraping'" and using bots that send more requests than a human could. Only public search engines get an exception, and only for indexes, "but not caches or archives". Shots belong to individual designers. Skip it. Use their public pages by hand for inspiration only.
- **Awwwards: not for training or any commercial use.** Its [terms](https://www.awwwards.com/terms/) say all material on the site is Awwwards' property, unauthorised use or reproduction is prohibited, and content may not be used commercially without permission. Featured sites stay the creators' IP. Its [robots.txt](https://www.awwwards.com/robots.txt) blocks search, tags and several paths and allows `/websites/` and `/sites/`. A polite open-source MCP exists, and its own authors say robots compliance and politeness grant no reuse rights and recommend legal review before commercial datasets or training ([review](https://thegeocommunity.com/blogs/generative-engine-optimization/awwwards-mcp-visual-retrieval-agents-not-geo-ranking/), [repo](https://github.com/INSANE0777/Awwwards-mcp)). The honest route: **ask Awwwards for permission**, or use their site only to build a list of URLs plus your own derived notes.
- **What the law says in general (US).** Scraping logged-out public pages is generally less exposed: in [Meta v. Bright Data](https://webscraping.ai/blog/is-web-scraping-legal) the court held Meta's terms did not bind logged-out collection. But [hiQ lost LinkedIn's contract claim](https://www.ropesgray.com/en/insights/alerts/2026/05/web-scraping-in-the-age-of-ai-guidance-for-data-owners-and-scrapers) after agreeing to its terms, and clickwrap terms are usually enforceable. Bypassing logins or anti-bot controls adds exposure. On training, [Bartz v. Anthropic and Kadrey v. Meta](https://www.congress.gov/crs-product/LSB10922) called training "highly transformative" but decided fair use fact by fact. Bartz still ended in a $1.5B settlement over pirated copies. The Copyright Office declined a categorical rule and no appeals court has ruled ([Ropes & Gray](https://www.ropesgray.com/en/insights/alerts/2026/05/web-scraping-in-the-age-of-ai-guidance-for-data-owners-and-scrapers)). Meaning: unresolved, so the lowest-risk path wins.
- **Rules for any crawl of live sites:** logged-out only, never accept a clickwrap or create an account; obey robots.txt; at most 1 request/second per host; use an identifying User-Agent; no anti-bot bypass; keep raw screenshots and HTML **private, never redistribute**; and prefer storing **derived features** (layout stats, palette, type scale, DOM-composition vector, your score) plus the URL over storing pixels or markup. That last step lowers risk but is not a safe harbour. Be extra careful with sites whose terms ban automation. One warning: a dataset on the Hub that includes Awwwards screenshots under an MIT tag (see the WebUI row) shows how licences get laundered. Do not copy that.

### 6.4 The names Avi mentioned (my best reading)

| He said | Most likely | Useful for WithAvi? |
|---|---|---|
| **Latitude** | [Latitude.sh](https://www.latitude.sh/pricing), bare-metal GPU cloud. (There is also [Latitude](https://docs.latitude.so/getting-started/introduction), an MIT LLM-observability tool, but he said "sign up", so the GPU cloud fits.) | **Not now.** On-demand H100 is $3.37/hr ($1.68/hr is the one-month commitment rate, $1.18 yearly) and was out of stock on 28 Nov ([price check](https://gpurentalprices.com/providers/latitude/h100), [explainer](https://www.compute.cafe/blog/on-demand-vs-commitment-gpu-prices)). HF Jobs A100 at $2.50/hr and Modal A100-80 at $2.50/hr are cheaper for our size and need no setup. Revisit only if we need a dedicated 27B GRPO box for days |
| **Handshake** | [Handshake AI](https://joinhandshake.com/blog/hai/introducing-handshake-ai/): sells AI labs expert-written tasks, rubrics and preference data, and pays experts to make it ([overview](https://at-pulse.com/stories/6251/)). The consumer Handshake is a student job board | **Not a data source for us.** It is a seller to labs and a place to earn, not a database we can query. The idea is the useful part: *expert preference data and rubrics are what labs pay for*. That is exactly Avi's blind picks (§3.5). Could hire a few designers to rank rounds later (**ESTIMATE**: cost not researched) |
| **Brokerit** | I could only find [BrokerIT](https://www.brokerit.ie/) (via [MDC](https://www.mdc.ie/brokerit/)), an Irish insurance-quoting platform | **No.** It is not trading data or a brokerage API. Probably misheard. Likely candidates for trading: Interactive Brokers, Alpaca, Polygon. **UNVERIFIED** which he meant. Ask him |
| **Cloud AI** | Unclear: "Claude" (Anthropic), Google Cloud AI/Vertex, or a vendor. **UNVERIFIED** | As a *data source* no, for any of them. Claude and OpenAI forbid training competing models on their outputs (§6.6) |

### 6.5 Later: backend and trading data (the same rules apply)

Public, licensable starting points I verified: [SEC EDGAR](https://www.sec.gov/search-filings/edgar-search-assistance/accessing-edgar-data) (free, no key; 10 requests/second and a declared User-Agent), and [Alpaca](https://docs.alpaca.markets/us/docs/about-market-data-api) market data plus free [paper trading](https://docs.alpaca.markets/us/docs/paper-trading) on the same API as live. For Hub finance datasets, many restrict use to non-commercial research or disclaim redistribution rights, so check each LICENSE and the upstream data provider's terms. The most valuable trading dataset is Avi's own: every decision the agent made, the context, and the outcome. That is data nobody else has, and it needs no scraping.

### 6.6 What to run where (from the stack Avi listed)

| Job | Use | Why |
|---|---|---|
| **Crawl + render** | **Modal** (Playwright in containers) | $30/month free credits on Starter ([plans](https://modal.com/pricing)). By the arithmetic above that is roughly 50K–100K screenshots a month (**ESTIMATE**: $30 ÷ $0.0003–$0.0006). EC2 is a fine alternative for one long job but you manage idle time |
| **Synthetic generation (the teacher)** | **DeepSeek API** | Its [terms explicitly allow training other models on outputs](https://kontinent.ai/en/blog/distillation-terms-of-service-teacher-models). `deepseek-flash` takes images and costs $0.15 in / $0.60 out per 1M tokens off-peak ([pricing](https://api-docs.deepseek.com/quick_start/pricing)). **ESTIMATE:** 10,000 pages × ~3K output tokens = 30M tokens ≈ $18 |
| **Judging screenshots** | DeepSeek Flash (vision) for bulk scoring, a different family from the Qwen student; Avi's blind pick for the final call | ~15M input tokens for 10K screenshots ≈ $2 (**ESTIMATE**, 1.5K tokens each) |
| **Claude and OpenAI API credits** | Writing briefs and specs, code review, and *held-out eval references you never train on* | [Anthropic and OpenAI contractually prohibit training competing models on their outputs](https://kontinent.ai/en/blog/distillation-terms-of-service-teacher-models) (that is a secondary summary; read the originals before relying on it). So their outputs should not go into the SFT or DPO data |
| **Claude Ultra / ChatGPT Pro** | Interactive work only: thinking, writing the briefs, reviewing. Not for bulk generation | Consumer subscriptions are separate from API credits. I did not verify their automation terms (**UNVERIFIED**), so do not script them |
| **Fine-tune** | **Modal A100-80 ($2.50/hr, uses the credits first) or HF Jobs A100-large ($2.50/hr)** | Same price. HF Jobs pushes straight to the Hub and has TRL examples. EC2 `g6e.xlarge` (1× L40S 48GB) is $1.861/hr on demand ([listing](https://tanod.dev/gpu/)) and works for the 9B but adds setup. Skip `p4d` ($21.958/hr, 8 GPUs) |
| **Store data** | Metadata, scores, picks, URLs → **Supabase free** (500 MB DB, 1 GB files, project pauses after a week idle: [pricing](https://supabase.com/pricing)). Screenshots and HTML → **a private HF dataset repo or S3** | 1 GB of files fills up fast: 10K screenshots at ~300 KB is already ~3 GB (**ESTIMATE**) |
| **Blind-pick review UI** | **Vercel** | Fine for a private review page. Hobby is restricted to personal or non-commercial use ([Hobby plan](https://vercel.com/docs/plans/hobby)), so move to a paid plan before WithAvi earns money |
| **GPU rental elsewhere** | Not needed yet | Latitude, RunPod, Lambda only if a 27B run needs days (§3.7) |

### 6.7 Minimum viable dataset for a design-taste LoRA (my estimates)

No study measures this for taste, so these are **ESTIMATES** built from what we do have: [LIMA](https://arxiv.org/abs/2305.11206) (1,000 curated examples shifted style and format), ScreenProof (critic trained on 17,285 rows, §1.6), and Basu's small-adapter runs (§2.1).

| Goal | Minimum to see an effect | Comfortable | Notes |
|---|---|---|---|
| **Student SFT** (brief → HTML/CSS in the WithAvi system) | **~1,500–2,000** verified pairs | **5K–10K** | Pairs must pass render + slop gates (§3.4). Seed with Tier-A public code, finish with your own accepted outputs. A few thousand clean pairs beat 1M raw ones |
| **Taste preference (DPO)** | **~300–500** Avi picks (chosen vs rejected, same brief) | 1.5K–3K | Quality of reasons matters more than count. Collect during §5 and every round |
| **Critic LoRA** (Qwen3.5-9B VLM) | **~5K** labelled screenshots | ~15K+ | ProofJudge used 17.3K. Capacity (LoRA rank 128) mattered more than extra data |
| **Eval set (frozen)** | **60–100** briefs | 150 | Never train on it |

Rough scale to hold in your head: 2,000 SFT pairs at ~4K tokens each is about 8M tokens, which is a few GPU-hours on an A100, so a first student run is **$10–$20** (ESTIMATE, consistent with §3.7). The expensive part is Avi's attention, not compute: aim for 20–30 minutes of picking per round.

### 6.8 Plan in order

1. §5 bake-off (12 briefs, 36 candidates). Nothing to source.
2. Pull WebSight + ronantakizawa/webui (filtered) + permissive icon sets into a private HF repo. Free.
3. Modal job: render 20–50K URLs you chose (docs sites, open-source templates, your own references), 1440px and 390px. Store derived features, keep pixels private.
4. DeepSeek Flash generates briefs→candidates; Qwen3.8-27B or Gemma judges stay local or on Modal; Avi picks 300–500 pairs.
5. SFT, then DPO, then eval (§3.6–3.8).

## 7. Open questions and what I did not verify
- Whether TRL's DPO trainer takes Qwen3.5 image inputs without custom code (GRPO is documented for VLMs; DPO page not confirmed).
- Whether Qwen3.8-27B QLoRA at 24GB is truly lossless (Unsloth's tweet) given Unsloth's own caution against 4-bit LoRA on Qwen3.5.
- Closed-model terms about training on their outputs (see §3.3).
- Per-component licences for third-party component libraries (e.g. 21st.dev) and WebCode2M's scraped pages.
- Any published SVG benchmark for the 9B.
- (§6) Which WebCode2M count is current (2.56M card vs 3.17M elsewhere); ScreenBench and StarVector dataset licences; whether Common Crawl sub-resources render faithfully; what "Brokerit" and "Cloud AI" mean; Claude Ultra / ChatGPT Pro automation terms; the original Anthropic/OpenAI terms (I relied on a [secondary summary](https://kontinent.ai/en/blog/distillation-terms-of-service-teacher-models)); all §6.6–6.7 dollar and size figures marked ESTIMATE.
- Real tokens/sec for Qwen3.5-9B LoRA on an A100 (the compute figures in §3.7 are my estimates).
- Several web sources I relied on report model names I could not independently confirm (e.g. "GPT-6.1 Sol", "Claude Sonnet 5", "Gemini 4 Argon"). The conclusions above rest on the structure of their results, not on those vendor names.

## 8. Index of primary sources

### Model cards

- [Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B)
- [Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B)
- [Gemma 4 12B](https://huggingface.co/google/gemma-4-12B-it)
- [Granite 4.2 8B](https://huggingface.co/ibm-granite/granite-4.2-8b)

### Papers

- [ScreenProof 2611.10234](https://arxiv.org/abs/2611.10234)
- [Amazon UI distillation 2609.04184](https://arxiv.org/abs/2609.04184)
- [WebViSE 2610.33929](https://arxiv.org/abs/2610.33929)
- [RubSE 2608.24138](https://arxiv.org/abs/2608.24138)
- [WebSight 2403.09029](https://arxiv.org/abs/2403.09029)
- [Design2Code 2403.03163](https://arxiv.org/abs/2403.03163)
- [MMLU-Pro 2406.01574](https://arxiv.org/abs/2406.01574)
- [Model collapse 2305.17493](https://arxiv.org/abs/2305.17493)
- [Self-preference 2404.13076](https://arxiv.org/abs/2404.13076)
- [RLHF diversity 2310.06452](https://arxiv.org/abs/2310.06452)
- [Scaling laws 2001.08361](https://arxiv.org/abs/2001.08361)
- [phi-1 2306.11644](https://arxiv.org/abs/2306.11644)
- [LIMA 2305.11206](https://arxiv.org/abs/2305.11206)
- [DPO 2305.18290](https://arxiv.org/abs/2305.18290)
- [DeepSeekMath/GRPO 2402.03300](https://arxiv.org/abs/2402.03300)

### Practitioner write-ups

- [21st.dev](https://21st.dev/blog/ui-reward-model-grpo)
- [Jasper Lu](https://jasperlu.com/blog/rl-design-taste/)
- [Rubric Lab](https://rubriclabs.com/lab/uirl)
- [Taste Labs](https://tastelabs.com/blog/mining-the-web-and-llm-artifacts)
- [Unsloth Qwen3.5](https://unsloth.ai/docs/models/qwen3.5/fine-tune)
- [Unsloth Qwen3.8](https://unsloth.ai/docs/models/qwen3.8)
- [HF Jobs pricing](https://huggingface.co/docs/hub/jobs-pricing)
