# WithAvi operating principles

These are the rules the repo, and every agent that works in it, has to follow. They exist so new work stays on-brand and useful without filling the tree with unused code. Read this with `AGENTS.md` and `docs/DESIGN_RULES.md`. If a prompt and this file disagree, this file wins on process; `docs/DESIGN_RULES.md` wins on visual design.

## 1. Functional over full

The goal is not to make the repository look complete. A thin tree that runs, can be checked, and can be extended beats a thick tree of frameworks nobody exercises. Do not add a tool, package, agent, or doc unless it is used in the next cycle.

## 2. Foundation first, then branches

Spend the time to get the trunk right: types, the rulebook, the critic, the event log, handoff, and CI. Branches (new components, new Avi poses, new pipeline stages) are built on that trunk. A shortcut that ships a flashy page and leaves no checker behind is not a win.

## 3. Run rate, with a quality floor

Optimize for a steady cadence of acceptable, mergeable output, not for rare perfect leaps and not for volume of tokens burned. A cycle that produces three honest variants, a score, and a decision is better than a weekend of unreviewed generation.

## 4. Spend tokens where they buy a decision

Tokens are for new information: a variant nobody has seen, a failing check, a verified UI pass, a reason Avi can learn from. They are not for re-pasting the dictionary, re-exploring a decided design, or unsupervised loops after scores have flattened. Cheap models explore. Expensive models finish and judge.

## 5. Right agent, right job

Claude plans, designs, and does visual QA. Codex (and cheap cloud agents) implement, retry, and generate variants. Grok Bot or Cursor coordinates and researches. Avi is the only person who merges to `main`. Do not put a specialist on a job it is bad at and hope a longer prompt will fix it.

## 6. The rulebook is a critic, not a filing cabinet

`docs/DESIGN_RULES.md` matters when it can reject work. A generator that cannot see a checker will remix. A generator scored by a different model, against a checker it cannot edit, plus Avi's pick, is the design system.

## 7. Encode lessons in structure

If an agent makes the same mistake twice, do not add another paragraph to a prompt. Add a type, a lint, a test, a token, or a rule in the checker. Prose rots. Checks run every time.

## 8. Think in types

Illegal states should be hard to represent. Shared data has one schema. Pipelines have typed errors and typed inputs. This is the lesson worth taking from *Functional Programming in Scala*; the implementation language of the trunk is TypeScript with Effect, not Scala.

## 9. Verify against the real thing

"It compiles" is not done. A visual change is done when someone, or an agent with a browser, has opened the preview and checked it against the rulebook. A pipeline change is done when it has been run on a real fixture. Attach the evidence to the task.

## 10. Separate generator and critic, then stop

The model that proposes a change does not get to grade itself. Stop a loop when the score target is hit, when scores plateau, when the round cap is hit, or when Avi chooses. Past that point the system starts gaming the judge.

## 11. One owner, one task, Avi merges

Work is handed through Backlog.md. One in-progress owner per task. Agents leave notes for each other in the repo, not in a private chat that the next model cannot see. Only Avi merges to the trunk.

## 12. Add-only memory, no silent rewrites

Raw events, scores, and Avi's thumbs-up or thumbs-down are appended, never overwritten. Derived views can be rebuilt. That is how the system takes in more data without being redesigned, and how later fine-tunes get honest training data.

## 13. Taste is a stop rule

Calm over hype. Signal over noise. Avi's PFP, not a generic AI look. If a change is on-spec and still feels like slop, it does not ship. The quality floor is "I would show this to someone I respect," not "an agent produced it."
