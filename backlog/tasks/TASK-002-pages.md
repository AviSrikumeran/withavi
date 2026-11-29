---
id: TASK-002
title: Static GitHub Pages deploy
status: in-progress
assignee: cursor
created: 2026-11-29
updated: 2026-11-29
---

## Description

Publish the showcase as a static export on GitHub Pages. `withavi.com` is served from `/`. `BASE_PATH` is set only when Pages reports the github.io project path.

## Acceptance criteria

- [x] `pnpm build`, `pnpm typecheck`, and `pnpm test` pass
- [x] `frontend/out` is a static export with no server routes
- [x] Pages workflow uses configure-pages, upload-pages-artifact, and deploy-pages
- [x] `docs/pages.md` lists the source setting and the DNS records
- [x] No secrets in git

## Handoff

Done: static export, Pages workflow, `BASE_PATH`, `docs/pages.md`. No `CNAME` file.
Not done: Avi enables Pages and DNS. The lab POST is not on the site.
Files: frontend, `.github/workflows/pages.yml`, `docs/pages.md`, README, AGENTS, backlog.
How verified: `pnpm test`, typecheck, build. Chrome clicked home, evolution, lab, and a variant at `/` and `/withavi/`.
Gotchas: re-run `pages` after saving the custom domain. `configure-pages` fails until Pages is enabled.
Next: Avi merges, sets Source to GitHub Actions, then DNS in `docs/pages.md`.
