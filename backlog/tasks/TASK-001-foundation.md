---
id: TASK-001
title: Foundation for the site and the design loop
status: in-progress
assignee: cursor
created: 2026-11-29
updated: 2026-11-29
---

## Description

Ship a working WithAvi trunk: the showcase page, an Effect cycle that can run locally on mock models, an append-only event log, and the research notes.

## Acceptance criteria

- [x] `pnpm test` covers the cycle, the store, and the post-text rejection
- [x] `pnpm cycle` writes events and a snapshot
- [x] Home, lab, and evolution render
- [x] Research notes are in `docs/research/` with sources
- [x] No secrets and no raw post text in git

## Handoff

Done: see the PR.
Not done: live gateway round, Supabase project creation, real Avi poses beyond the PFP and placeholders.
Files: frontend, backend, shared, docs, loop, vault, supabase/migrations.
How verified: unit tests, one local cycle, browser screenshots.
Gotchas: Effect `eventlog` is unstable, so it is not the store. The loop is manual.
Next: Avi reviews the hero and either keeps the trunk or picks a lab variant.
