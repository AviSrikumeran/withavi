---
id: TASK-003
title: Recruiter-ready showcase polish
status: done
assignee: cursor-cloud
created: 2026-12-07
updated: 2026-12-07
---

## Description

Make the public home feel like a calm personal showcase a recruiter can enjoy in one scroll: brand-first hero, clear story, no resume structure, no unfinished placeholders. Keep tokens, Avi voice, and sticky beats. Confirm the GitHub Pages URL still deploys after merge.

## Acceptance criteria

- [x] Hero reads as WithAvi without needing the nav
- [x] No "Rive later" captions on the public home
- [x] Primary nav is quiet; Lab and Evolution sit in the footer
- [x] Home stays on token palette, Bricolage, Azeret Mono, and Avi first person
- [x] `pnpm test`, `pnpm typecheck`, and `pnpm --filter @withavi/web build` pass
- [x] Browser check of home on desktop and a narrow width

## Handoff

Done: brand-first hero, quieter nav, atmosphere wash, clearer copy, closer links, mobile overflow fix, Pages docs note.
Not done: apex DNS still on Squarespace; live github.io updates only after merge.
Files: `frontend/app/*`, `frontend/components/*`, `shared/src/defaults.ts`, `docs/pages.md`, `docs/LOG.md`, `backlog/*`.
How verified: `pnpm test`, typecheck, web build; Chrome at 1280 and 390; CTA scroll to Collect.
Gotchas: `withavi.com` is still Squarespace. Share `https://avisrikumeran.github.io/withavi/` until DNS moves.
Next: Avi merges, then optionally points the domain at GitHub Pages per `docs/pages.md`.
