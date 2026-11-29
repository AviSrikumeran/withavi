---
title: X research findings
date: 2026-11-28
summary: Avi's bookmarks, Phantom-like references, official Phantom motion clips, and a follow list for front-end taste. Read-only; nothing was posted.
status: reference
---

# WithAvi.com — X research findings

Researched Saturday, Nov 28, 2026, evening (America/Chicago, CST / UTC-6).  
Account used: Avi’s signed-in X plugin, `@avisrikumeran` (user id `2033683400868106240`).  
Rules honored: no posts, likes, or DMs. Every URL and handle below was returned by an X tool or a fetched public page. Nothing is fabricated.

This file covers: Avi’s bookmarks; Phantom-like design references; official Phantom motion clips on X; a follow/learn system for front-end taste; and a merged AI-slop blacklist (full source notes live in `ai-slop-blacklist.md`).

---

## 0. Highlight — Avi’s most recent bookmark (code-driven video / motion tools)

**This is the first bookmark in his library.** It is *not* a video-to-code reverse-engineering tool. It is a compilation of tools that **make cinematic video and motion design out of code** (code → frames → MP4), so you can tweak easing, color, type, and camera and re-render. That is still the right toolkit for breaking down Phantom: you watch the motion, then rebuild it as editable code.

### The bookmark Avi actually saved

- Author: **@RoundtableSpace** (0xMarioNawfal), resharing a video from **@theozguratillay**
- URL: https://x.com/RoundtableSpace/status/2126575569756463262
- Posted: Saturday, Nov 28, 2026, 1:15 AM CST
- Engagement at fetch: 157 likes, 213 bookmarks
- Full text (note-tweet):

> Stop paying for AI video credits. Claude Code and Codex can make cinematic videos entirely in code.
>
> → CineCode: describe a film, and Claude writes the script, codes the scenes, sets the camera and exports an MP4
> → Every Frame is Code: 3D scenes, particles and transitions, every frame generated in code
> → Video Shotcraft: 150 ready-made shots for product videos, synced to music
> → Cinematic Video Skill: documentary-style motion graphics from a single topic
>
> All free on GitHub.

The attached video is the original 37-second clip from Özgür Atilla: https://x.com/theozguratillay/status/2126254520334229508 (Friday, Nov 27, 2026, 3:59 AM CST; 2,247 likes, 4,672 bookmarks). The X API returned only the short/truncated Turkish text of that post. A public full-text copy of the same post (same id and timestamp) lists **eight** GitHub repos, not four. All eight were checked on GitHub:

| # | Tool | Repo (verified) | What it actually does |
|---|------|-----------------|------------------------|
| 1 | **CineCode** | https://github.com/sarpstar/cinecode | You describe a film; an agent writes the script, builds every frame in code (often HTML / headless Chrome, Three.js for 3D), designs sound, exports MP4. Site: https://cinecode.video |
| 2 | **Every Frame is Code** (motion-kit) | https://github.com/kiselas/every-frame-is-code | The most useful one for UI motion. A frame is a pure function `draw(ctx, t)` in Canvas / WebGL / Three.js / GLSL. Seekable, deterministic, one-line easing edits, then frame-by-frame MP4. Live demo: https://kiselas.github.io/every-frame-is-code/ |
| 3 | **Video Shotcraft** | https://github.com/Vincentwei1021/video-shotcraft | Product-promo skill: captures *real pages*, picks from ~150 Remotion shot recipes, beat-syncs, exports an editable Remotion project. Closest thing to “site → motion code.” |
| 4 | **Marketing Videos** | https://github.com/sub-level/marketing-videos | Claude Code + Remotion, optional AI footage, for launch films. |
| 5 | **Cinematic Video Skill** | https://github.com/mylxsw/cinematic-video-skill | One-line brief → documentary-style Remotion motion graphics + generated score. |
| 6 | **Video Motion Craft** | https://github.com/vibegameengine/video-motion-craft | Remotion + FFmpeg skill for cuts, motion, edit, export. |
| 7 | **Motion Lab** | https://github.com/berlinify/motion-lab | Remotion, Three.js, GSAP, and Motion Canvas in one kit — 3D camera, explainers, effects. Directly relevant to web motion. |
| 8 | **ESCAPEMENT** | https://github.com/Leonxlnx/escapement | Not a general tool: a 36s car film built in Blender with Python. Useful as a workflow reference, not a library to install. |

Özgür’s own note (from the full text): these repos are not the same job. Some draw every pixel in code; some edit AI footage in code. The win is control — fix one second without regenerating the whole clip.

### How we can use this to break down Phantom’s animations

1. **Record or download** Phantom’s site and the official X product films listed in §3 (do not scrape; use our own captures and public posts).
2. **Watch like a director:** timing, easing (bouncy vs ease-out), what squashes, what stays still, where color and type enter, whether the ghost/mascot is the only thing with spring.
3. **Rebuild, don’t “AI-see.”** None of these tools automatically turn a video into production CSS. The workflow is: feed stills + a screen recording to an agent *with* motion-kit / Motion Lab / Shotcraft installed, and ask it to approximate the motion as `draw(ctx, t)`, GSAP, or Remotion. Because frames are code, you can change one spring or hex and re-render.
4. **Shotcraft** can capture real Phantom (and later WithAvi) pages and storyboard them with 2.5D camera recipes — good for product films, not a substitute for a real site implementation.
5. **Restraint rule from motion-kit itself:** unguided models make navy backgrounds, neon gradients, atmosphere-only particles, linear motion, and crossfades. That is slop. Phantom’s motion has a source (the mascot) and a personality. Copy that discipline.

---

## 1. Avi’s bookmarks

**Access:** Succeeded via `get_users_bookmarks` on Avi’s account.  
**Folders:** `get_users_bookmark_folders` returned none — there are **zero bookmark folders**.  
**Complete?** Yes. One page, `result_count: 65`, no `next_token`. All 65 are represented below. Most are from late 2026, with a tail back to Feb–Apr 2026.

**Honest overview:** This library is *not* mainly a front-end taste board. The dominant theme is **AI agents / Claude Code / harnesses / “build a company with bots.”** The front-end, motion, type, and illustration signals are a minority — but they are strong when they appear. Several “design” hits are 3D-in-code or typography engines, which actually fit the WithAvi brief better than generic Dribbble shots.

### Ranked design-relevant bookmarks

1. **@RoundtableSpace — code-driven cinematic video (the highlight above)**  
   https://x.com/RoundtableSpace/status/2126575569756463262  
   The motion-from-code kit. Highest-leverage save for Phantom teardown and WithAvi product films.

2. **@kail_designs (Kailash) — ASCII Magic library**  
   https://x.com/kail_designs/status/2112181119760376066 (Oct 19, 2026; 1,562 likes, 1,631 bookmarks)  
   Bio: launch videos, Awwwards jury. 634 pieces of *animated* ASCII / halftone / dither art, including UI screens, mascots, loaders, 3D shapes. A distinctive, anti-slop illustration direction (texture, not Midjourney orbs).

3. **@reactiive_ (Enzo Manuel Mangano) — WebGPU animation**  
   https://x.com/reactiive_/status/2040511285998313827 (Apr 4, 2026; 16,430 likes, 7,623 bookmarks)  
   Design engineer at Coinbase. “React Native WebGPU… really flipping my perspective on animations.” High-craft motion reference, fintech-adjacent.

4. **@birdabo — Pretext (text layout at 120fps)**  
   https://x.com/birdabo/status/2038219452337074677 (Mar 29, 2026; 11,822 likes, 6,260 bookmarks)  
   A TypeScript library that measures and lays out text far faster than the DOM; magazine layouts and chat bubbles at 120fps. Typography and layout as a first-class craft problem.

5. **@thebuggeddev — Three.js orbital gallery**  
   https://x.com/thebuggeddev/status/2041232652385292794 (Apr 6, 2026; 609 likes)  
   Design engineer exploring Three.js: a “super sleek 3D orbital gallery,” with live + code links. Character-driven / 3D web energy.

6. **@contraben (ben / Contra Labs) — Frontier Design Benchmark**  
   https://x.com/contraben/status/2123144312494178479 (Nov 18, 2026; 2,431 likes)  
   A benchmark for *design* capability in models, not just coding. Useful later when scoring WithAvi directions. Site cited in the post: https://contralabs.com/frontierdesign

7. **@Nyxera0x — Mac mini teardown in three.js**  
   https://x.com/Nyxera0x/status/2119791803704504493 (Nov 9, 2026)  
   Product explained by taking it apart in code, part by part, clocked to the animation. A model for “show the system,” which is close to Avi’s pipeline/vision site.

8. **@RoundtableSpace — Meta’s internal design system, open-sourced**  
   https://x.com/RoundtableSpace/status/2091182355171991908 (Aug 22, 2026)  
   “META JUST OPEN-SOURCED THE DESIGN SYSTEM POWERING 13,000+ OF ITS INTERNAL APPS.” Systems thinking, not marketing-page slop.

9. **@RoundtableSpace — Pixel Art Lighter**  
   https://x.com/RoundtableSpace/status/2119350461144957238 (Nov 8, 2026)  
   A free browser tool for normal maps / light masks on 2D sprites so pixel art still reacts to light. Relevant if WithAvi icons stay cartoony but grounded.

10. **@BenJames_____ — USB-Clawd**  
    https://x.com/BenJames_____/status/2041157626155741272 (Apr 6, 2026; 19,499 likes)  
    A physical, character-driven object that reacts when Claude is done. Not a website, but it is the same instinct as Avi’s PFP: a mascot with a job, not a decoration.

11. **@rileybrown — Blender room / Clawd cinematic, all in code**  
    https://x.com/rileybrown/status/2119902109709537708 (Nov 9, 2026; 7,080 likes)  
    Agent-built 3D scene, camera, character motion, lighting. Taste reference for character-in-a-world, not a UI kit.

12. **@runwayml — “Runaway Luggage” brand film**  
    https://x.com/runwayml/status/2041154625013711081 (Apr 6, 2026)  
    Short brand film from two stills + a brief. How a product film can carry personality.

Other bookmarks that touch making/visuals but are less about site taste: more RoundtableSpace 3D/Blender posts (Eiffel Tower, 24-hour Three.js game, procedural shaders), @jess_weng18’s educational game (playful learning UX), and several link-only saves (`@farzyness`, `@samgrows`, `@davidonchainx`, `@Av1dlive`) whose *content* is a URL or quote, not a written design thesis.

### The rest of the 65, in one line

Almost everything else is agent-harness / Claude Code setup, “company in 72 hours,” job-search agents, OCR, memory systems, security-for-vibe-coded-apps (`@Hartdrawss`), and founder interviews. Useful for Avi the builder; not a typography or motion moodboard. If we want X to teach *taste*, the follow list in §4 matters more than this library as it stands.

---

## 2. External references with Phantom-like qualities

“Phantom-like” here means: playful 3D or cartoon character, springy motion, bold color, friendly rounded type, a crypto/wallet or tool product with a personality. Official product accounts on X right now post mostly *feature/marketing films*, not case-study breakdowns of their marketing sites. Studio-side Phantom posts from Bakken & Bæck did **not** appear in archive search (query returned zero). Web case studies (not X posts) fill that gap and are labeled as such.

### Strongest references (ranked)

1. **@phantom** — official product motion on X. See the full clip list in §3. Best recent craft posts: Phantom Terminal launch, iPhone launch (2022), Connect, Prediction Markets, Cash, and the “long-press to hide balance” microinteraction.  
   https://x.com/phantom

2. **Phantom marketing site — who actually made the look (web, not an X post).**  
   Bakken & Bæck case: https://bakkenbaeck.com/case/phantom  
   Motion write-up (AGOF): https://www.a-g-o-f.com/phantom  
   Accessibility/tech note (Framer Motion + Lottie, Next.js): https://bakkenbaeck.com/tech/accessibility-case-study-phantom  
   Confirmed ingredients: custom **Phantom Sans** with F37 Foundry (inktrap display weight); multi-tone gradients; sticker / 3D illustration language; **bouncy mascot as the motion source** that then spreads into logo, UI, and scroll surprises; logo animation by Gianluca Alla.  
   Verified X accounts (handles exist; a `from:bakkenbaeck OR from:f37foundry` Phantom search returned **no posts**): `@bakkenbaeck`, `@f37foundry`. `@GianlucaAlla` exists but is tiny (32 followers). `@agof` on X is a different, empty account — not the motion studio.

3. **@family** — “Your new favorite crypto wallet.” Personality, video-led launches, very little template chrome. Strong motion posts:  
   https://x.com/family/status/1935364399440564306 (Jun 18, 2025, 89s video, 244 likes) — onboarding manifesto  
   https://x.com/family/status/1920893832696058270 (May 9, 2025, 89s video, 194 likes)  
   https://x.com/family/status/1924875141005144109 (May 20, 2025, Avaax launch, 263 likes)  
   Note: in Feb 2026 they announced winding down the Family iOS app (grace period into 2027). The brand/motion work is still worth studying.

4. **@rainbowdotme** — Rainbow, “the wallet that rewards you for having fun onchain.” Candy-color brand, playful tone. Recent grid is more trading/predictions than design essays. A clear brand-voice + motion clip:  
   https://x.com/rainbowdotme/status/2079244785219486194 (Jul 20, 2026, 32s, “You trade. We handle the rest.”)

5. **@linear** — not a wallet, but the motion/type benchmark Avi named. Recent craft posts:  
   https://x.com/linear/status/2124966257682190838 (Nov 23, 2026) — “New in Linear for Mac: Multi-touch gestures”  
   https://x.com/linear/status/2121314208885465531 (Nov 13, 2026, 7s video) — “Slide to merge” on iOS/Android  
   https://x.com/linear/status/2120238712877400547 (Nov 10, 2026) — short review-inbox motion  
   People: `@karrisaarinen` (CEO), `@MaximeHeckel` (building at Linear, writes about web/design/shaders), `@emilkowalski` (previously Linear and Vercel; now teaching).

6. **@browsercompany** / **@diabrowser** — official Arc/Dia family. `@browsercompany` (“Building a better way to use the internet with @diabrowser,” 145k followers). `@diabrowser` is the current product account. **Do not use `@arc`** — that handle is a different crypto project (“Economic OS”). `@ArcBrowser` is an empty unused handle.

7. **@lusionltd (Lusion™)** — “epic, real-time interactive experiences.” Character-driven 3D web studio. https://x.com/lusionltd (14.3k followers)

8. **@basementstudio** — “A digital studio making cool shit that performs.” 18.9k followers. High-craft marketing sites.

9. **@active_theory** — Creative technology & experience studio. 16.3k followers.

10. **@awwwards** — The usual awards feed; `@kail_designs` (already in Avi’s bookmarks) is an Awwwards juror.

11. **@greensock (GSAP)**, **@rive_app (Rive)**, **@framer**, **@LottieFiles** — the motion stack Phantom-class sites actually ship (Phantom’s site case study names Framer Motion + Lottie). Tool accounts, not taste gurus, but their posts are full of motion clips.

12. **@kail_designs**, **@reactiive_**, **@thebuggeddev** — already in Avi’s bookmarks; keep them in the follow set.

A public search for *other people’s* “Phantom wallet animation / typography / landing page” posts was almost unusable: meme-coin impersonators, Halloween “mascot” tokens, scam warnings. I did not treat those as design references.

---

## 3. Public video / GIF posts of Phantom’s animations

All of the following are **from @phantom**, with video attachments, returned by `get_users_posts` or `search_posts_all` (`from:phantom has:videos`). Dates converted to America/Chicago dates. No third-party designer breakdown of the *marketing site* scroll/mascot system showed up in search.

### Best for motion / product feel

| Post | When | Length | Why it matters |
|------|------|--------|----------------|
| https://x.com/phantom/status/1990878537700815011 | Tue, Nov 18, 2025 | 24.7s | **Phantom Terminal** launch. 3,301 likes, 455 bookmarks. Desktop product film: charts, speed, a confident “pro tool” tone. |
| https://x.com/phantom/status/1488158676363845632 | Mon, Jan 31, 2022 | 27.1s | **iPhone app launch.** 11,565 likes. Early, very polished “Phantom everywhere you go” film — still one of their highest-engagement motion posts. |
| https://x.com/phantom/status/1999442547039756491 | Fri, Dec 12, 2025 | 47.3s | Prediction Markets intro, 1,866 likes. Longer brand/product narrative. |
| https://x.com/phantom/status/2003172024013971878 | Mon, Dec 22, 2025 | 47.3s | Prediction Markets “now live,” 927 likes. |
| https://x.com/phantom/status/2000964388816355610 | Tue, Dec 16, 2025 | 10.4s | Phantom Connect SDK launch, 1,086 likes. Tight, friendly product motion. |
| https://x.com/phantom/status/1991271831458963629 | Wed, Nov 19, 2025 | 15.8s | Cash Accounts launch, 822 likes. |
| https://x.com/phantom/status/1992964452585451616 | Mon, Nov 24, 2025 | 15.0s | Monad mainnet, 930 likes. Ghost emoji as brand punctuation, not decoration overload. |
| https://x.com/phantom/status/1989145885209686461 | Fri, Nov 14, 2025 | 4.9s | **Microinteraction:** “long press your balance to hide it.” 407 likes. The kind of small, physical gesture WithAvi should obsess over. |
| https://x.com/phantom/status/2001803285465059518 | Thu, Dec 18, 2025 | 6.5 **minutes** | Terminal breakdown. Long-form product education, not a hero loop. |
| https://x.com/phantom/status/1399825899374059520 | Tue, Jun 1, 2021 | 16.3s | Early “new tabs / NFT home / token swapper” feature film. Historical UI motion. |
| https://x.com/phantom/status/1404521099396751363 | Mon, Jun 14, 2021 | 9.2s | 3D NFT viewer / custom sneakers — early 3D in the product. |

### Recent 2026 clips (more campaign than craft, but official motion)

Friends/referral films: https://x.com/phantom/status/2123821312959496605 (14s, Nov 20, 2026), https://x.com/phantom/status/2126444006674743699 (3s, Nov 27), https://x.com/phantom/status/2126057699268001976 (2s, Nov 26). Perps / Anthropic IPO product clips: https://x.com/phantom/status/2121297321979973688, https://x.com/phantom/status/2121024825238163668. Election/prediction UI: https://x.com/phantom/status/2117759751648100382, https://x.com/phantom/status/2117409487854383547.

**Gap:** I did not find official @phantom posts that say “here is our website typography / scroll animation / color system.” The mascot-and-site motion lives on phantom.com and in the Bakken & Bæck / AGOF case studies above. One official reply, https://x.com/phantom/status/2118758001708544370 (Nov 6, 2026), says “great animation. might need to steal this 👻” — a reply, not a self-breakdown.

---

## 4. How to maximize X for learning front-end design + simplicity/clarity

**Verified handles only.** Every account below was resolved with `get_users_by_usernames`. For this list I kept accounts the API marks `verified: true` (Blue or Business), plus official product/studio accounts we already resolved. I did **not** recommend `@JoshWComeau` — the handle exists but the bio says the account is no longer active.

### Accounts worth following (15 people, then a short studio/tool set)

**Clarity, type, and product craft**

1. **@raunofreiberg** — Rauno. Design at Vercel. Obsessive interface craft and simplicity. 99k followers.
2. **@emilkowalski** — Emil Kowalski. Previously Linear and Vercel; now teaching. Motion and interaction at a very high level. 124k. (Handle is `emilkowalski`, not `emilkowalski_` — that one does not exist.)
3. **@steveschoger** — Steve Schoger. Senior Staff Designer at Shopify, previously Tailwind. The clean, obvious-in-retrospect UI lesson. 128k.
4. **@jh3yy** — jhey. Staff tastemaker, Shopify brand design studio; ex Google and Vercel. “Many can build it. Few can explain it.” Motion + interface, and he explains. 149k.
5. **@argyleink** — Adam Argyle. Shopify design-engineer; previously Chrome, CSSWG. How CSS actually does the thing. 59k.
6. **@MaximeHeckel** — Building at Linear; writes about web, design, and shaders. 15k. Directly on the Linear-motion axis.
7. **@rsms** — Rasmus Andersson. Designer of Inter, Figma, Spotify. Typography and software craft. (Use him to *understand* Inter, not to default to it on WithAvi.) 95k.
8. **@evilrabbit_** — Evil Rabbit. Head of Creative Studio at Vercel. 48k.
9. **@delba_oliveira** — Delba. “For the love of the craft.” Previously Vercel. 132k.
10. **@pacocoursey** — Paco. Quiet account, very high craft signal. 42k.
11. **@Una** — Una Kravets. Chrome Web Experience DevRel, CSSWG, CSS Podcast. 88k.
12. **@sarah_edo** — Sarah Drasner. Animation/SVG literacy at a deep level; now Chrome. 307k.
13. **@hakimel** — Hakim El Hattab. Slides, reveal.js, playful interactive demos. 39k.
14. **@karrisaarinen** — Karri Saarinen. CEO of Linear; previously Coinbase and Airbnb. Product taste from the top of a craft-led company. 97k.
15. **@vponamariov** — Victor. High-volume, concrete UI/UX fixes (hierarchy, type, spacing). 36k. Use for drills, not as a visual identity.

**Already in Avi’s bookmarks, still follow if he isn’t:** `@kail_designs` (Awwwards jury, launch films), `@reactiive_` (Coinbase design engineer), `@thebuggeddev` (Three.js / design engineering).

**Products and studios to watch, not just people:** `@phantom`, `@rainbowdotme`, `@family`, `@linear`, `@browsercompany`, `@diabrowser`, `@lusionltd`, `@basementstudio`, `@active_theory`, `@awwwards`, `@bakkenbaeck`, `@f37foundry`, `@greensock`, `@rive_app`, `@framer`.

Useful and real but *not* Blue-verified, so left off the core 15: `@shadeed9` (Ahmad Shadeed, design engineer / CSS), `@piccalilli_` (front-end education), `@5t3ph` (Stephanie Eckles, design systems). Worth a follow anyway; they just didn’t meet the verified-handle bar for the core list.

### High-signal search queries

X search operators that actually helped in this research (the API uses `min_likes:`, not `min_faves`). Prefer **videos** when studying motion.

```
from:jh3yy has:videos min_likes:50 -is:retweet
from:emilkowalski has:videos min_likes:20 -is:retweet
from:raunofreiberg (CSS OR animation OR typography OR "design system") -is:retweet
from:MaximeHeckel (shader OR motion OR typography) has:media
from:steveschoger (UI OR typography OR spacing) min_likes:20
from:linear has:videos min_likes:50 -is:retweet
from:phantom has:videos min_likes:100 -is:retweet
from:family has:videos min_likes:50
from:rainbowdotme has:videos min_likes:20
from:lusionltd OR from:basementstudio OR from:active_theory has:media min_likes:10
"landing page" (typography OR motion OR GSAP OR "design engineer") has:videos min_likes:80 -is:retweet
("AI slop" OR "looks like AI") (landing OR typography OR Inter OR gradient) min_likes:20 -is:retweet
```

Caveats from this run: `from:phantom (animation OR typography OR rebrand)` mostly hit joke replies, not case studies. `min_likes:` was not always honored by the search API (some result pages mixed in 0-like posts). When a result is a meme-coin or a $49-redesign pitch, skip it.

### A simple saving system (Avi currently has no folders)

Build folders the first time a post is worth keeping. Suggested set, kept small on purpose:

| Folder | What goes in |
|--------|----------------|
| `motion` | Springs, page-load orchestrations, microinteractions, product films (Phantom Terminal, Linear “slide to merge,” Family launch videos). |
| `type` | Pairings, tracking, custom faces, Pretext-level layout, F37 / foundry posts. |
| `character` | Mascots and illustration with a job — Avi-PFP language, not sparkle bots. ASCII/dither, thick-outline cartoon, 3D characters. |
| `crypto-ui` | Wallet/fintech UI that still has a personality (Phantom, Rainbow, Family). |
| `anti-slop` | Threads and checklists of tells. The blacklist in `ai-slop-blacklist.md` is the starting kit. |
| `layouts` | Landing and product-page structure that is *not* hero + 3 cards. |

Habit: if a post is only a tool list, put it in `anti-slop` or skip it. If you can point to *one concrete decision* (a type pairing, a spring, a color, a layout break), it earns a folder.

---

## 5. Recurring design patterns (across bookmarks + product accounts)

- **Personality lives in a character and in motion, not in a gradient.** Phantom’s own case studies say the bouncy mascot is the *source* of motion, then it spreads. Family and Rainbow do the same with tone. Avi’s PFP can play that role if the rest of the page stays quieter.
- **Product films on X ≠ the marketing site.** Official wallets post feature videos (Terminal, referrals, perps). The scroll-and-mascot system is on the site and in studio case studies. Study both.
- **Code-as-motion is already in Avi’s taste.** His newest bookmark, the Three.js galleries, Pretext, WebGPU, ASCII/dither — he keeps saving “the frame is code,” not “the frame is a Midjourney still.”
- **Defaults have a fingerprint, and it moves.** 2024 slop was Inter + purple gradients. 2026 slop is also cream/terracotta, acid-green-on-black, Space Grotesk/Geist, eyebrow pills, and three icon cards. See §6.
- **Craft shows up in microinteractions and states** (hide-balance long-press, slide-to-merge, button press, empty/error), not in more decoration.
- **Custom type is part of the Phantom lesson** (Phantom Sans / F37), not “a unique Google Font picked at random.”

---

## 6. AI slop — merged "never do" blacklist

Full source-by-source notes, authors, and URLs: **[ai-slop-blacklist.md](ai-slop-blacklist.md)**.

Primary sources (all fetched): Anthropic’s current `frontend-design` skill and their earlier “Improving frontend design through Skills” article; Design for AI principles (yaps.ai); samber `frontend-design-deslop` checklist; Krirox `anti-ai-slop` skill; febbhav `signs-of-ai-design` (written to drop into `.cursorrules` / `CLAUDE.md`); hankimis `AI-DESIGN-TELLS`; miqdadbadjuber `antislop-ui`; kiselas motion-kit; plus X posts from `@reshax0`, `@jagu_builds`, `@yituihi`, `@Dionisselamii`, `@TabishHassanDev`, `@pstuart`.

**Meta-rule:** these are unexamined defaults, not a religion. The AI look is many of them at once with no point of view. WithAvi’s brief (bouncy character motion, thick outlines, coral hoodie, teal glasses) is allowed — that’s a choice. Do not “AI-ify” it with sparkles and purple.

### Color
- No purple/indigo/violet gradients or indigo-500 as the default “modern” accent; no gradient text on headlines.
- Do not “fix” purple by falling back to cream/#F4F1EA + terracotta/#D97757, emerald, or near-black + acid-green/vermillion (those are the 2026 defaults).
- No unsourced blob/glow behind the hero; light needs a source.
- One neutral family + at most two accents; AA contrast; no grey-on-grey; no skittles status pills; no glowing colored shadows on dark themes; no raw Tailwind `*-500` soup or a stock shadcn theme shipped untouched.

### Type
- Do not default to Inter, Roboto, Arial, Open Sans, Lato, or system-ui. Space Grotesk, Geist, and Instrument Serif are now second-wave tells if chosen by reflex.
- Real scale, real pairing, optical tracking on display. No one-word-in-a-different-color headlines, no ALL-CAPS eyebrow pills (`✨ Introducing…`), no `A · B · C` chrome, no `→` on every button, no giant italic serif startup hero, no 9–11px labels, no mono body “for hacker flavor.”

### Layout
- Do not ship nav → centered hero → logo wall → **three icon cards** → testimonials → pricing → FAQ → CTA as the only structure. A bento grid is the same reflex now.
- No centered “Get Started + Learn More” hero with a gradient orb. No `01/02/03` unless the content is a sequence. No left-edge color stripe on ordinary cards. No one radius + one shadow on everything; no 24px+ blob cards; no hairline *and* fat shadow together; no page-wide glassmorphism; no decorative background grids; no invented “Trusted by 5,000+ teams.”

### Motion
- No identical fade-up on every section; no `transition-all duration-300` / scale-105 as the only hover; no animate-everything; no endless pulses or fake carets.
- Bounce belongs on Avi the character, not on every card. Honor `prefers-reduced-motion`. Never leave content at `opacity: 0` waiting on JS.
- Also avoid unguided “cinematic” slop: navy + neon + atmosphere particles + linear motion + only crossfades.

### Iconography / illustration
- No emoji as icons. No Sparkles/Wand/Bot/Brain/Cpu as the generic “AI” mark. No unmodified Lucide starter set for every concept.
- No Midjourney orbs, Alegria figures, Unsplash laptop-pointers, or a fake macOS terminal hero (unless it’s a real dev tool with real output).
- For WithAvi: use Avi’s actual PFP language, not a generic ghost or sparkle bot. Don’t decorate the UI with “Powered by Granite.”

### Copy
- Cut: unlock, unleash, supercharge, seamless, elevate, empower, revolutionize, transform, leverage, next-generation, “in today’s fast-paced…,” “whether you’re a X or a Y,” “the future of X,” “Build the future of ___,” “AI-powered,” “Build faster. Ship smarter.”
- No em-dash addiction, no “it’s not just X, it’s Y,” no lorem, no “Get Started / Learn More / Submit” as the only CTAs, no “Something went wrong,” no “No items yet ✨.”
- Write like a person: specific verbs, named subjects, real or honestly placeholder data, sentence case, one job per sentence.

### Craft gate
- Design hover, focus-visible, active, disabled, loading, empty, and error. One signature move, everything else quiet.

---

## Method and limits

- Bookmarks: one authenticated call, 65/65, no folders.
- Public reads: `search_posts_all` (full archive) and `get_users_posts` on `@phantom`, `@rainbowdotme`, `@family`, `@linear`. Max results per call were lowered by the API to 25, so product-account grids are “latest 25 original posts,” not a complete history. Older Phantom videos were pulled with `from:phantom has:videos min_likes:80` and `start_time=2021-01-01`.
- Official Phantom/Rainbow/Family/Linear *keyword* searches (`design OR typography OR rebrand`) often returned 0 or joke replies; going through `has:videos` and raw latest posts worked better.
- Some search pages ignored `min_likes`. Promo and meme-coin posts were discarded.
- Studio case studies (Bakken & Bæck, AGOF) are web sources, clearly labeled. An X search of those studio accounts for “Phantom” returned no posts.

## Sources
Every external source cited above, as a link.
- [x.com/RoundtableSpace/status/2126575569756463262](https://x.com/RoundtableSpace/status/2126575569756463262)
- [x.com/theozguratillay/status/2126254520334229508](https://x.com/theozguratillay/status/2126254520334229508)
- [github.com/sarpstar/cinecode](https://github.com/sarpstar/cinecode)
- [cinecode.video](https://cinecode.video)
- [github.com/kiselas/every-frame-is-code](https://github.com/kiselas/every-frame-is-code)
- [kiselas.github.io/every-frame-is-code/](https://kiselas.github.io/every-frame-is-code/)
- [github.com/Vincentwei1021/video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft)
- [github.com/sub-level/marketing-videos](https://github.com/sub-level/marketing-videos)
- [github.com/mylxsw/cinematic-video-skill](https://github.com/mylxsw/cinematic-video-skill)
- [github.com/vibegameengine/video-motion-craft](https://github.com/vibegameengine/video-motion-craft)
- [github.com/berlinify/motion-lab](https://github.com/berlinify/motion-lab)
- [github.com/Leonxlnx/escapement](https://github.com/Leonxlnx/escapement)
- [x.com/kail_designs/status/2112181119760376066](https://x.com/kail_designs/status/2112181119760376066)
- [x.com/reactiive_/status/2040511285998313827](https://x.com/reactiive_/status/2040511285998313827)
- [x.com/birdabo/status/2038219452337074677](https://x.com/birdabo/status/2038219452337074677)
- [x.com/thebuggeddev/status/2041232652385292794](https://x.com/thebuggeddev/status/2041232652385292794)
- [x.com/contraben/status/2123144312494178479](https://x.com/contraben/status/2123144312494178479)
- [contralabs.com/frontierdesign](https://contralabs.com/frontierdesign)
- [x.com/Nyxera0x/status/2119791803704504493](https://x.com/Nyxera0x/status/2119791803704504493)
- [x.com/RoundtableSpace/status/2091182355171991908](https://x.com/RoundtableSpace/status/2091182355171991908)
- [x.com/RoundtableSpace/status/2119350461144957238](https://x.com/RoundtableSpace/status/2119350461144957238)
- [x.com/BenJames_____/status/2041157626155741272](https://x.com/BenJames_____/status/2041157626155741272)
- [x.com/rileybrown/status/2119902109709537708](https://x.com/rileybrown/status/2119902109709537708)
- [x.com/runwayml/status/2041154625013711081](https://x.com/runwayml/status/2041154625013711081)
- [x.com/phantom](https://x.com/phantom)
- [bakkenbaeck.com/case/phantom](https://bakkenbaeck.com/case/phantom)
- [www.a-g-o-f.com/phantom](https://www.a-g-o-f.com/phantom)
- [bakkenbaeck.com/tech/accessibility-case-study-phantom](https://bakkenbaeck.com/tech/accessibility-case-study-phantom)
- [x.com/family/status/1935364399440564306](https://x.com/family/status/1935364399440564306)
- [x.com/family/status/1920893832696058270](https://x.com/family/status/1920893832696058270)
- [x.com/family/status/1924875141005144109](https://x.com/family/status/1924875141005144109)
- [x.com/rainbowdotme/status/2079244785219486194](https://x.com/rainbowdotme/status/2079244785219486194)
- [x.com/linear/status/2124966257682190838](https://x.com/linear/status/2124966257682190838)
- [x.com/linear/status/2121314208885465531](https://x.com/linear/status/2121314208885465531)
- [x.com/linear/status/2120238712877400547](https://x.com/linear/status/2120238712877400547)
- [x.com/lusionltd](https://x.com/lusionltd)
- [x.com/phantom/status/1990878537700815011](https://x.com/phantom/status/1990878537700815011)
- [x.com/phantom/status/1488158676363845632](https://x.com/phantom/status/1488158676363845632)
- [x.com/phantom/status/1999442547039756491](https://x.com/phantom/status/1999442547039756491)
- [x.com/phantom/status/2003172024013971878](https://x.com/phantom/status/2003172024013971878)
- [x.com/phantom/status/2000964388816355610](https://x.com/phantom/status/2000964388816355610)
- [x.com/phantom/status/1991271831458963629](https://x.com/phantom/status/1991271831458963629)
- [x.com/phantom/status/1992964452585451616](https://x.com/phantom/status/1992964452585451616)
- [x.com/phantom/status/1989145885209686461](https://x.com/phantom/status/1989145885209686461)
- [x.com/phantom/status/2001803285465059518](https://x.com/phantom/status/2001803285465059518)
- [x.com/phantom/status/1399825899374059520](https://x.com/phantom/status/1399825899374059520)
- [x.com/phantom/status/1404521099396751363](https://x.com/phantom/status/1404521099396751363)
- [x.com/phantom/status/2123821312959496605](https://x.com/phantom/status/2123821312959496605)
- [x.com/phantom/status/2126444006674743699](https://x.com/phantom/status/2126444006674743699)
- [x.com/phantom/status/2126057699268001976](https://x.com/phantom/status/2126057699268001976)
- [x.com/phantom/status/2121297321979973688](https://x.com/phantom/status/2121297321979973688)
- [x.com/phantom/status/2121024825238163668](https://x.com/phantom/status/2121024825238163668)
- [x.com/phantom/status/2117759751648100382](https://x.com/phantom/status/2117759751648100382)
- [x.com/phantom/status/2117409487854383547](https://x.com/phantom/status/2117409487854383547)
- [x.com/phantom/status/2118758001708544370](https://x.com/phantom/status/2118758001708544370)
