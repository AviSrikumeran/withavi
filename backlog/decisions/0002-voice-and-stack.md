---
id: DEC-002
title: Voice and stack
date: 2026-11-29
status: accepted
---

Avi speaks in the first person. Hero line: "I read X so you don't have to."

The pipeline is TypeScript and Effect. Python is reserved for a future ML edge and is not in the tree. Scala is not used.

The generator and the critic are different models. There is no unsupervised overnight loop. Only Avi merges to `main`.

Rejected: a Scala or ZIO service, a nightly GitHub cron, and letting the generator grade itself.
