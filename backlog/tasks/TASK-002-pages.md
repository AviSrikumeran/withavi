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

- [ ] `pnpm build`, `pnpm typecheck`, and `pnpm test` pass
- [ ] `frontend/out` is a static export with no server routes
- [ ] Pages workflow uses configure-pages, upload-pages-artifact, and deploy-pages
- [ ] `docs/pages.md` lists the source setting and the DNS records
- [ ] No secrets in git

## Handoff

Done:
Not done: the export, the workflow, and the DNS note.
Files:
How verified:
Gotchas:
Next: make the site static, then add the workflow.
