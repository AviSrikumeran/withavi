---
title: Constrained generative design system
date: 2026-11-28
summary: Why a rulebook pasted into a public model retrieves and remixes, and the generator-critic loop (grammar, exemplars, hard checks, a different-model critic, human stop) that explores inside the brand.
status: reference
---

# What to call Avi's system, and how to build one

**Date:** 28 Nov 2026 (America/Chicago)  
**Question:** If we hand a WithAvi rulebook plus assets to a public model, it will retrieve and remix (RAG-like) instead of inventing designs we haven't seen that still stay on brand. What is that kind of system actually called, and what's a baseline architecture that generates *new* work inside the constraints?  
**Added question:** Is this an "RSI loop" (recursive self-improvement) with a stopping condition, and do you need a fine-tuned small model on your own data to get worthwhile output?

X search note: the public X search API silently drops `min_likes` filters. Engagement numbers below were read from `public_metrics` on each post, not assumed from the query.

---

## 1. The best name (and why it is not RAG)

**Best everyday name:** a **constrained generative design system**.

**Other accurate names, depending on the layer:**

| Layer | What people call it |
| --- | --- |
| The rules themselves | Design language, visual grammar, or (historically) a **shape grammar** |
| The machine-readable rules | Design tokens + composition rules; **design-system-as-code**; Google's **DESIGN.md** |
| The marketing shorthand | Brand DNA / brand engine (often just "paste the guidelines into the prompt") |
| How new work is produced | Constrained generation; exploratory / combinatorial creativity (Boden) |
| The loop that keeps it honest | Generator–critic, or generate-then-evaluate, with a human taste gate |
| A later specialization | Style LoRA / character LoRA, or a small model fine-tuned on your design language |

**One-paragraph explanation.** You already have a language: colors, type, outlines, Avi's face, motion values, and a list of things you will never do. A *dictionary* of those rules is not enough, because a public model will either ignore them and drift back to its own default look, or treat the dictionary like a retrieval pile and collage nearby examples. A constrained generative design system does three extra things. First it turns the dictionary into a **grammar**: tokens, primitives (cards, headlines, sticker outlines, Avi moods), and composition rules that say what may combine with what. Then a **generator explores** that space — many candidates, slight parameter changes, prompts that forbid copying a past layout — so the output can be new even though the parts are familiar. Then a **critic scores** each candidate against the rulebook and against existing exemplars for novelty, and *you* pick the keepers. Those keepers go back into the exemplar library. That is how you get designs you have not seen, that still look like WithAvi.

**Why this is different from RAG.** RAG retrieves stored chunks and conditions the next answer on them. It is a lookup-plus-rewrite tool. It is good at staying consistent with facts you already wrote down, and bad at exploring. Several sources now treat this as a real tradeoff, not a vibe: retrieval grounds the model (higher brand alignment, less generic output) but also shrinks variety; unconstrained generation is more novel and more sloppy. The system above *uses* retrieval (the rulebook, the tokens, the exemplar library) as the **constraint set and the memory**, then forces exploration *inside* those bounds, then rejects anything that is either off-brand or too close to a past example. RAG is the filing cabinet. The generator–critic loop is the studio.

**A naming warning.** In CAD and architecture, "generative design" often means Autodesk-style optimization (let the computer propose thousands of mechanical forms). That is a cousin, not the same thing. In graphic and product design, the older precise term is **shape grammar** (Stiny and Gips, 1972): a set of visual rewrite rules that can produce a whole *language* of designs, not one layout. Margaret Boden later called working inside a style **exploratory creativity**, recombining familiar parts **combinational creativity**, and changing the rules themselves **transformational creativity**. WithAvi should spend most of its time in the first two, and only change the rulebook when Avi deliberately updates it.

---

## 2. Sources (verified)

### X posts and threads

1. [Aaron (@SolBurq), 22 Nov 2026](https://x.com/SolBurq/status/2124474070616121558) — 68 likes, 32 bookmarks. AI did most of the labor only after a brand board and design language were locked; he predicts the human role becomes setting that language, then iterating.
2. [uaghazada (@uaghazadae), 20 Aug 2026](https://x.com/uaghazadae/status/2090525353940820049) — 600 likes, 907 bookmarks. Open-sourced a product's entire design language as an agent skill: real color values, motion springs, and type-checked component recipes, not a vibe prompt.
3. [Freddy Fang (@freddyfvng), 22 Nov 2026](https://x.com/freddyfvng/status/2124639965237641562) — Generate 3–5 variations *inside* the brand system, then prompt to adjust. This is the cheap version of "explore, then pick."
4. [Leonardo (@leoophoenix), 23 Nov 2026](https://x.com/leoophoenix/status/2124823272860913988) — "Your team can generate 10 landing pages with AI. Will all 10 look like the same company?" The brand system (components, rules, examples) is what makes new pages consistent.
5. [K28 (@K28DesignLab), 14 Nov 2026](https://x.com/K28DesignLab/status/2121552398401564948) — The breakthrough was "teaching AI agents my design language, not just prompting them."
6. [0xRafy (@0xRafy), 26 Oct 2026](https://x.com/0xRafy/status/2114790626965237810) — 26 likes, 19 bookmarks. Anthropic's frontend-design skill: plan the design system before writing code, then review its own screenshots and fix what looks off.
7. [aiedge_ (@aiedge_), 1 Nov 2026](https://x.com/aiedge_/status/2116772271763427517) — 100 likes, 183 bookmarks. Points to Anthropic's public skills repo, including frontend-design, as reusable agent context.
8. [Luong Nguyen (@luongnv89), 28 Nov 2025](https://x.com/luongnv89/status/1994344582868308076) — How the official frontend-design plugin is installed; early confirmation that the skill exists to fight generic AI UI.
9. [Emm (@emmanuel_2m), 9 Nov 2024](https://x.com/emmanuel_2m/status/1855165522280624148) — 33 likes. Merging a **style LoRA** with a **character LoRA** gave consistent style *and* characters from the first generation (text-to-image only).
10. [Olivia Moore (@omooretweets), 9 Nov 2024](https://x.com/omooretweets/status/1855309919161028871) — 61 likes. Trained a character LoRA and a style LoRA from a handful of pictures in minutes, then mixed strengths — the practical mascot recipe.
11. [DEXTUNE (@dextune), 21 Nov 2026](https://x.com/dextune/status/2123944495330865226) — 22 likes. CityEngine **shape grammar** rules generate many buildings whose height and style stay editable through parameters. A clear demo of "rules in, family of new forms out."
12. [Kunal (@kunal_twts), 19 Sep 2026](https://x.com/kunal_twts/status/2101250939030278428) — 26 likes. Fine-tuning does not add intelligence; it changes the *distribution* a model is good at. For a narrow style or format, a 7B/8B LoRA on clean examples often beats a bigger general model.
13. [Towards AI (@towards_AI), 3 Nov 2026](https://x.com/towards_AI/status/2117507550081917245) — Measured self-grading bias: a model scoring its own drafts ran 7.7 points hotter than other judges. If Avi uses an LLM critic, it should not grade its own work alone.
14. [imjustnewatai (@imjustnewatai), 26 Jul 2026](https://x.com/imjustnewatai/status/2081221459226034524) — 760 likes, 415 bookmarks. What labs actually mean by RSI: measuring runaway self-improvement, models designing chips, self-play, closed-loop training of successors. Useful contrast — this is not a website design loop.

### Web and papers

15. [Margaret Boden, "Creativity and Artificial Intelligence" (IJCAI 1997)](https://ijcai.org/proceedings/1997/0229.pdf) — Combinational / exploratory / transformational creativity, and the hard part is *evaluating* new ideas, not just generating them.
16. [MIT on shape grammars, 1972–2022](https://architecture.mit.edu/news/shape-computation-fifty-years-1972-2022) — Stiny and Gips: a grammar of visual rewrite rules that generates a language of designs.
17. [IBM Research, Palette (3 Nov 2026)](https://huggingface.co/blog/ibm-research/palette-deck-building) and [github.com/IBM/project-palette](https://github.com/IBM/project-palette) — A 20B open model LoRA-tuned on a design language, plus a check-and-repair harness. Frontier models "have their own house style, and no amount of prompting stops them drifting back to it." They synthesized ~1,000 decks (~10,000 slides) with a *large teacher* first. Honest caveat in the same post: PresentBench scores general deck quality, **not** whether the output follows a specific design language.
18. [Google Labs, DESIGN.md (open-sourced 21 Apr 2026)](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-design-md/) and [github.com/google-labs-code/design.md](https://github.com/google-labs-code/design.md/) — Tokens (exact values) plus prose (why those values exist). `npx @google/design.md lint` can check token use and contrast. This is the current standard format for "hand the grammar to an agent."
19. [Anthropic, "Improving frontend design through Skills"](https://claude.com/resources/articles/improving-frontend-design-through-skills) and the skill itself, [frontend-design/SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) — Names the failure mode **distributional convergence**: without a skill, models sample the statistically safe center (Inter, purple gradients, generic cards). A skill is a constraint layer, not a fine-tune.
20. [Figma, Introducing Specs (15 Oct 2026)](https://www.figma.com/blog/introducing-figma-specs/) and [How to put your design system to work with the Figma agent](https://www.figma.com/blog/how-to-put-your-design-system-to-work-with-the-figma-agent/) — Markdown specs plus library guidelines (rules, exceptions, anti-patterns) so an agent composes from approved components instead of inventing new ones.
21. [v0 Design Systems 2.0](https://www.v0.build/docs/design-systems-2) — Teach v0 your components, tokens, and conventions once; it is saved as a skill. v0 grounds itself in real source and should not use unverified tokens.
22. [ACM study: context strategies for design-system-compliant UI generation](https://dl.acm.org/doi/pdf/10.1145/3772363.3798616) — Pasting a style guide into the prompt hit ~71% compliance; retrieving relevant rules hit ~85%; assembling from a **pre-validated component registry** hit ~95%. Constraints beat prose.
23. [tianpan, "When RAG Makes Your AI Worse" (5 May 2026)](https://tianpan.co/blog/2026/05/05/rag-creativity-grounding-tradeoff-generative-tasks) — RAG helps grounded tasks and can hurt exploration-constrained tasks (ideation, novel designs), because the "right" answer is not already in the corpus.
24. [Madhavrao, "Design systems are constraint systems"](https://madhavrao.in/garden/design-systems-are-constraints.html) — Once a model emits UI, the design system is the grammar it must compose in. Over-constrain and you kill exploration; a grammar guarantees well-formed sentences, not good ones. Taste stays human.
25. [Zhao et al., "When Is Enough Enough in Self-Evolving LLM Systems?" (arXiv:2610.04756)](https://arxiv.org/abs/2610.04756) — Self-evolving loops that keep going until a budget runs out waste compute and can overfit the evaluator. They propose stopping when expected gains fall below a minimum worthwhile threshold, and returning an *earlier* artifact, not the last one.
26. [Semantic early-stopping for writer–critic agent loops (arXiv:2606.27009)](https://arxiv.org/html/2606.27009) — Don't only use `max_iterations`. Stop when consecutive drafts stop changing in meaning *and* quality stops improving, with a hard cap as a failsafe.

---

## 3. Recommended baseline for WithAvi

Built for a solo student, not a lab. Do not fine-tune a site-wide model on day one. Build the grammar, the library, and the loop first. The loop *creates* the data a later small model would need.

### (a) Grammar layer — tokens, primitives, composition rules

This is the rulebook (`DESIGN_RULES.md`) plus a machine-readable twin:

- **Tokens:** coral, teal, warm brown, cream, ink; type scale; spacing; radii; outline weight; motion easing and duration. Put exact values in a `DESIGN.md` (Google's format) and in CSS variables. Lint with `@google/design.md` when you can.
- **Primitives:** stacked pastel cards, huge regular-weight headlines with sticker outlines, Avi in a small set of moods (idle, thinking, wink, win, oops), thick-outlined icons. No new primitive gets invented in a one-off prompt.
- **Composition rules:** one idea per screen; Avi is big in the hero and appears only at story beats (Collect, Analyze, Trade, Watch); bouncy motion is for Avi, everything else glides; never use the slop blacklist.
- **Ship it as an agent skill**, the same pattern as Anthropic's frontend-design skill and the Open Analytics skill thread above. Any future Cursor / Claude / Codex run loads the skill *before* it designs. A public model with only a pasted dictionary will still drift. A skill plus tokens plus a registry of components is the constraint set.

### (b) Exemplar library

A folder of things that already passed Avi's taste, not a pile of "inspiration":

- The PFP and any later Avi drawings, with captions for mood and pose
- Approved layout screenshots and short notes on *why* they passed ("coral is the one loud color; teal only on the glasses and one UI accent")
- A few "almost but no" examples, labeled with the rule they broke
- Phantom is a motion and calm-system reference, not an exemplar to copy (different mascot, different palette, no thick outlines)

The library is both few-shot context *and* the novelty baseline: a new candidate should be on-brand and *not* a near-duplicate of something already in the folder.

### (c) Generator that explores

Never ask for one page and keep it.

- Always emit **3–5 candidates** (Freddy Fang's habit).
- Vary something deliberate each time: layout skeleton, type pairing within the allowed set, card stacking, which story beat Avi appears on, motion intensity within the allowed range.
- Use **divergence prompts**: "Do not reuse the hero structure of exemplar 03." Randomize parameters inside bounds (spacing scale 1.0–1.15, not 0.5–3.0).
- For UI code: Cursor or Claude with the WithAvi skill, optionally v0 once you have real components and tokens to import. Prefer composing from your primitives (the ACM registry result) over free-forming new CSS.
- For illustration: start with few-shot style references of the PFP; as soon as you have ~10–20 consistent Avi drawings, train a **character LoRA** (Avi) and a **style LoRA** (thick outline, warm cartoony-real). Mix them the way Emmanuel and Olivia Moore demoed. That is the highest-leverage fine-tune, and it is narrow enough for a solo dev.
- For the mascot in product: [Rive](https://rive.app) state machines for those five moods, driven by the page, not a new AI image every scroll. Code-driven motion (GSAP or Motion) for everything that is not Avi.

### (d) Critic that scores, then a stop

Two critics, because one LLM grading itself is biased (@towards_AI):

1. **Hard checks (code, not vibes):** only allowed colors; contrast; no blacklisted patterns (purple glow, Inter-on-white, robot icons, fake chat bubbles); outline weight present; motion duration in range. This is Palette's insight: *build the checker first.* A repair is kept only if the check improves.
2. **Soft rubric (a different model than the generator):** on-brand, calm not casino, hierarchy clear, Avi used at the right beat, not kiddie, not Corporate Memphis, not generic 3-card SaaS hero. Score novelty against the exemplar library (embedding distance or a simple "too close to #N" call).

**Stop when one of these is true:**

- The rubric clears a threshold Avi set (for example, all hard checks pass and soft scores ≥ 8/10), or
- Quality has plateaued (two rounds in a row, drafts are semantically the same and the score is not going up — the early-stopping paper), or
- A hard cap of rounds is hit (3–5 is plenty for a landing section), or
- **Avi has picked a winner.** Human approval always wins, and the winner is what gets saved.

Do not keep iterating until the critic is flattered. Self-evolving systems overfit their evaluator if you let them run.

### (e) Human taste loop

Avi is the only source of taste. Each pick (and each firm no) is logged with a one-line reason and added to the exemplar library. After you have a few dozen approved layouts, *then* you have the raw material to fine-tune a small model the Palette way: synthetic variations of *your* winners, with short rationales ("I considered a neon chart; rejected it because of rule 8"), checked by the same harness.

Until that library exists, a public model plus the skill plus the critic plus your picks *is* the system. It is not "just RAG," as long as you force multiple divergent candidates and reject near-duplicates.

---

## 4. Is Avi correct?

**Short answer:** the instinct is right; the labels need a tighter fit; the fine-tuned small model is the right *later* move, not the first one.

### "This is an RSI loop with a stopping condition"

**Partly.** The useful part of the idea is: generate, evaluate, keep the improvement, stop when it is no longer worth going. That loop is real, and researchers now study it under names like **self-evolving LLM systems**, **writer–critic loops**, and **recursive self-refinement**. The stopping condition is not optional. Papers from 2026 show that running until a budget is exhausted wastes tokens, can overfit the judge, and often should return an earlier artifact, not the last one ([arXiv:2610.04756](https://arxiv.org/abs/2610.04756), [arXiv:2606.27009](https://arxiv.org/html/2606.27009)).

**But "RSI" in the lab sense is a different claim.** On X, recursive self-improvement usually means a model improving its own capabilities or weights in a closed loop — chips designing chips, agents training successors — the thing Anthropic and OpenAI job listings talk about measuring ([@imjustnewatai](https://x.com/imjustnewatai/status/2081221459226034524)). A WithAvi design loop does not rewrite the model's intelligence. It rewrites *artifacts* (a layout, a skill file, an exemplar). If the rulebook itself is updated, Avi should do that on purpose, not let the model quietly mutate the brand. Call it a **generator–critic loop with a human stop**, and keep the stop.

### "You need a fine-tuned SLM on your own data"

**Directionally yes, immediately no.** This is the same principle as Granite 4.2 8B for trading: a smaller model that lives on *your* distribution beats a general model that keeps sliding back to its own. IBM's Palette team said that out loud: frontier models have a house style, and prompting does not reliably kill it. A 20B LoRA trained on a design language, wrapped in a checker, competed with much bigger closed systems on deck quality ([Palette post](https://huggingface.co/blog/ibm-research/palette-deck-building)). Kunal's point is the same at smaller scale: fine-tuning changes the distribution a model is good at, which is exactly what a brand is ([@kunal_twts](https://x.com/kunal_twts/status/2101250939030278428)).

**The catch, from the same IBM post, is the data factory.** Palette did not fine-tune first. They wrote the language, built the checker, used a *large teacher* to synthesize about 1,000 decks, repaired every broken slide, put the reasoning (including rejected alternatives) into the training set, and *then* trained the LoRA. They also found that **reference examples moved the teacher more than adding another rule to the prompt.** And they admit PresentBench still does not measure brand-language fidelity.

So Avi is right that a public model plus a pasted dictionary will not get him to a durable house style. He is early if he fine-tunes Granite (or any 8B) for WithAvi UI before he has a library of approved, checker-validated work. The sequence that matches both his instinct and the evidence:

1. Grammar + skill + checker (now).
2. Big-model generator, many candidates, critic, Avi picks (now — this is the teacher loop).
3. Character LoRA + style LoRA on the PFP, as soon as there are enough clean Avi drawings (soon, and this *is* a small-model fine-tune, just for pictures).
4. Optional later: a UI-code LoRA in the Palette pattern, trained on his approved pages and their rationales, still wrapped in the checker. That is the Granite-shaped move, once the data exists.

**Bottom line.** Don't hand the dictionary to a public model and hope. Don't call the design loop RSI. Do build a constrained generator with a critic and a human stop. Do plan to specialize a small model on WithAvi data — illustrations first, UI code only after the exemplar library is real.

## Sources
Every external source cited above, as a link.
- [x.com/SolBurq/status/2124474070616121558](https://x.com/SolBurq/status/2124474070616121558)
- [x.com/uaghazadae/status/2090525353940820049](https://x.com/uaghazadae/status/2090525353940820049)
- [x.com/freddyfvng/status/2124639965237641562](https://x.com/freddyfvng/status/2124639965237641562)
- [x.com/leoophoenix/status/2124823272860913988](https://x.com/leoophoenix/status/2124823272860913988)
- [x.com/K28DesignLab/status/2121552398401564948](https://x.com/K28DesignLab/status/2121552398401564948)
- [x.com/0xRafy/status/2114790626965237810](https://x.com/0xRafy/status/2114790626965237810)
- [x.com/aiedge_/status/2116772271763427517](https://x.com/aiedge_/status/2116772271763427517)
- [x.com/luongnv89/status/1994344582868308076](https://x.com/luongnv89/status/1994344582868308076)
- [x.com/emmanuel_2m/status/1855165522280624148](https://x.com/emmanuel_2m/status/1855165522280624148)
- [x.com/omooretweets/status/1855309919161028871](https://x.com/omooretweets/status/1855309919161028871)
- [x.com/dextune/status/2123944495330865226](https://x.com/dextune/status/2123944495330865226)
- [x.com/kunal_twts/status/2101250939030278428](https://x.com/kunal_twts/status/2101250939030278428)
- [x.com/towards_AI/status/2117507550081917245](https://x.com/towards_AI/status/2117507550081917245)
- [x.com/imjustnewatai/status/2081221459226034524](https://x.com/imjustnewatai/status/2081221459226034524)
- [ijcai.org/proceedings/1997/0229.pdf](https://ijcai.org/proceedings/1997/0229.pdf)
- [architecture.mit.edu/news/shape-computation-fifty-years-1972-2022](https://architecture.mit.edu/news/shape-computation-fifty-years-1972-2022)
- [huggingface.co/blog/ibm-research/palette-deck-building](https://huggingface.co/blog/ibm-research/palette-deck-building)
- [github.com/IBM/project-palette](https://github.com/IBM/project-palette)
- [blog.google/innovation-and-ai/models-and-research/google-labs/stitch-design-md/](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-design-md/)
- [github.com/google-labs-code/design.md/](https://github.com/google-labs-code/design.md/)
- [claude.com/resources/articles/improving-frontend-design-through-skills](https://claude.com/resources/articles/improving-frontend-design-through-skills)
- [github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
- [www.figma.com/blog/introducing-figma-specs/](https://www.figma.com/blog/introducing-figma-specs/)
- [www.figma.com/blog/how-to-put-your-design-system-to-work-with-the-figma-agent/](https://www.figma.com/blog/how-to-put-your-design-system-to-work-with-the-figma-agent/)
- [www.v0.build/docs/design-systems-2](https://www.v0.build/docs/design-systems-2)
- [dl.acm.org/doi/pdf/10.1145/3772363.3798616](https://dl.acm.org/doi/pdf/10.1145/3772363.3798616)
- [tianpan.co/blog/2026/05/05/rag-creativity-grounding-tradeoff-generative-tasks](https://tianpan.co/blog/2026/05/05/rag-creativity-grounding-tradeoff-generative-tasks)
- [madhavrao.in/garden/design-systems-are-constraints.html](https://madhavrao.in/garden/design-systems-are-constraints.html)
- [arxiv.org/abs/2610.04756](https://arxiv.org/abs/2610.04756)
- [arxiv.org/html/2606.27009](https://arxiv.org/html/2606.27009)
- [rive.app](https://rive.app)
