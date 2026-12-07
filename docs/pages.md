---
title: GitHub Pages
date: 2026-12-07
summary: The static site already publishes to github.io. Point withavi.com at GitHub when you leave Squarespace.
---

# Pages

1. Live now: [avisrikumeran.github.io/withavi](https://avisrikumeran.github.io/withavi/). Merge to `main` runs the `pages` workflow.
2. Repo Settings → Pages → Source: GitHub Actions. Custom domain later: `withavi.com`. Save, then re-run `pages`. Enforce HTTPS once GitHub offers it.
3. Apex `A` on `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
4. Apex `AAAA` on `@`: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`.
5. `www` `CNAME` to `avisrikumeran.github.io`. On 2026-12-07 the apex still answered as Squarespace, so DNS has not moved yet.

No `public/CNAME`. An Actions publish ignores that file. `BASE_PATH` is `/withavi` on the github.io project URL and empty once `withavi.com` is the Pages domain.
