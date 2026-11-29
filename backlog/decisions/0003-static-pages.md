---
id: DEC-003
title: Static GitHub Pages, no CNAME file
date: 2026-11-29
status: accepted
---

The showcase is a Next.js static export. GitHub Pages Actions publish `frontend/out`. `withavi.com` is built with an empty base path. `BASE_PATH` is `actions/configure-pages` `base_path`, so it is `/withavi` only while the Pages URL is still the github.io project path. One HTML file cannot be rooted at both `/` and `/withavi`.

Rejected: `public/CNAME` containing `withavi.com`. A GitHub Actions publishing source ignores that file, and a honored file would send the github.io URL at the custom domain before DNS exists. Rejected: `static_site_generator: next`, which rewrites `next.config.js` and does not target `next.config.ts`.

The lab `POST` route cannot be static. Picks stay on the backend runner.
