---
id: DEC-001
title: Public repo, post text stays in the database
date: 2026-11-29
status: accepted
---

The repo stays public, including the vault and any future trading code.

Rejected: a private twin repo for the vault and the pipeline.

Raw X post text is not committed. Events may store a post id and scores. Full text, if kept, lives in Postgres. The schema and a check constraint reject `text`, `fullText`, `postText`, and `rawText`.
