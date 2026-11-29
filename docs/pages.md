---
title: GitHub Pages
date: 2026-11-29
summary: Turn on Pages from Actions, then point withavi.com at GitHub's published addresses.
---

# Pages

1. Repo Settings → Pages → Source: GitHub Actions. If the first `main` push failed before this, re-run the `pages` workflow.
2. Custom domain: `withavi.com`. Save, then re-run `pages` so the next build uses `/`. Enforce HTTPS once GitHub offers it (up to 24 hours). Add the domain in GitHub before DNS ([custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)).
3. Apex `A` on `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
4. Apex `AAAA` on `@`: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`.
5. `www` `CNAME` to `avisrikumeran.github.io`. Do not append `/withavi`. GitHub redirects `www` to the apex.

No `public/CNAME`. An Actions publish ignores that file ([publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)). If Pages honored it, `https://avisrikumeran.github.io/withavi/` would redirect to `withavi.com` before DNS worked.

`BASE_PATH` is the Pages `base_path`. It is `/withavi` while the site URL is the github.io project path, and empty once `withavi.com` is the Pages domain.
