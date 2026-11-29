---
title: Phantom design teardown
date: 2026-11-28
summary: Measured read of phantom.com (color, type, motion, layout) and what WithAvi should borrow as a system without copying Phantom's lavender, ghost, fonts, or files.
status: reference
---

# Phantom (phantom.com) design teardown, for WithAvi.com

Researched 2026-11-28. Sources: live HTML/CSS/JS pulled with curl, Chrome headless screenshots, the site's own video files, official Phantom blog, studio case studies, YouTube oEmbed checks.
Tags: **[measured]** = read from Phantom's shipped code/assets. **[sourced]** = stated by Phantom or a credited studio. **[inferred]** = my reading, not confirmed.
Proprietary Phantom assets (fonts, Lottie, MP4/WebM, CSS/JS bundles) were studied and are **not** in this repo. Remote clips are linked in [Sources](#sources).

---

## 1. Color [measured]

Phantom's CSS uses a token set (`--eofi4s0…`) switched by theme class. Four themes: light, dark, deep-purple, and a "glass" theme. The values:

| Role | Hex | Notes |
|---|---|---|
| **Signature lavender (brand purple)** | `#AB9FF2` | Most-used color in the CSS (500 hits). Buttons, accent, glow `0 0 54px #AB9FF2` in dark theme. |
| Pale lavender | `#E2DFFE` | Secondary buttons, tinted section cards, hero CTA fill |
| Deep aubergine / "night purple" | `#3C315B` | Text on light bg, dark-purple theme bg, hero ring tint. |
| Darker purple | `#2C2250`, `#383763` | Dark-purple theme surfaces |
| Ink / near-black | `#1C1C1C` | Dark theme bg, text on pastel cards |
| Dark surface raise | `#28282C`, `#2E2E32`, `#34343A` | Dark UI layers and borders |
| Warm off-white (not pure white) | `#FFFDF8` | Light bg + text on dark. Warm, slightly creamy. |
| Cool off-white | `#FDFCFE`, `#F4F2F4`, `#E9E8EA` | Nav pill, card fills, borders |
| Mid grays | `#86848D`, `#A09FA6` | Secondary text |
| **Accent: lime / "chartreuse"** | `#F1FF52` | Glass-theme primary. Matches lime balance numbers in the Cash visuals. |
| Accent blue | `#4A87F2` | Section card bg (also the Cash hero blue) |
| Accent green | `#2EC08B` | Section card bg |
| Accent butter yellow | `#FFFFC4` (pale), `#FFD13F` / `#FFD600` (strong) | Section cards; strong yellow = ghost coin |
| Accent blush pink | `#FFDADC` | Section card bg |
| Accent orange-coral | `#FF7243` | Focus ring / illustration accent (the "Long/Short" short-side red-orange) |
| Market semantics | `#45E863` green, `#FF0037` red | Chart candles, PnL |
| Misc | `#6CA0FB` (light blue), `#0D0621` (near-black violet), `#220404`, `#031203` | Tinted dark backgrounds for status states |

Page background on desktop screenshot is a pale lavender tint, about `#F5F2FF` [measured from screenshot pixel; not a named token].

**Homepage section cards** use this exact set (class `_521mn9*`): `#4A87F2 · #2EC08B · #E9E8EA · #AB9FF2 · #E2DFFE · #1C1C1C · #3C315B · #FFFFC4 · #FFDADC · #FFFDF8 · #FFD13F`. Each text color is either `#1C1C1C` or `#FFFDF8`. Nothing in between.

Shadows/glass: nav uses `backdrop-filter: blur(20–40px)` and a 157° diagonal white gradient border (65% → 10% → 20% → 10% alpha). The dark theme glow shadow is `0 0 54px #AB9FF2`; soft float shadow `0 -3px 40px rgba(28,28,28,.09), 0 2px 10px rgba(28,28,28,.08)`.

## 2. Typography

- **Family: "Phantom"** (custom, loaded as woff2 from `/_web_platform_assets/fonts/`). Weights shipped: Light 200, Book 300, Regular 400, Medium (500), Bold 700, each with italic. Body text is declared at weight **350**. A second font **"PhantomCash"** (Regular only, ~3.5 KB, so a tiny display/logo subset) is used for the Cash brand. [measured]
- **Who made it:** F37 Foundry. Phantom's blog says "custom font…in collaboration with F37 Foundry." F37's own page calls it **a modification of F37 Zagma**, with ink-traps copied from the wordmark, the tail removed from the "a", and a horizontal added to the "4". Bakken & Bæck also mention a "Phantom Sans **inktrap** weight for display uses." [sourced]
- It is proprietary, so I did not keep the font files. Don't ship them.
- **Headings are weight 400, not bold.** Display scale [measured]:
  - 150px / line-height .9 / tracking -0.025em (≤1279px: 110px; ≤767px: 48px)
  - 96 / 1.1 / -0.025em (72 → 32 on mobile)
  - 64 / 1.0
  - 40 / 1.2
  - 32 / 1.2
  - 24 / 1.35
  - body 20 / 1.4 at weight 350; 18; 15; 13 / 16px
- Hero in screenshot: "Your home for trading crypto, predictions, perps, and more" is large, centered, white-on-black, tight leading, sentence case. Eyebrow line "Where the world trades" above, at 80% opacity.
- Phantom Cash visuals use a **chunky bold display with a thick white sticker outline** (see the Cash hero film linked below). Sticker-style outlined headlines are the closest thing to Avi's thick-outline PFP language in the whole system.
- Free look-alikes if you want something similar without licensing (**inferred**, not Phantom's choice): Bricolage Grotesque, Space Grotesk, Familjen Grotesk, Instrument Sans. For a cartoon-ier voice: Gabarito, Fredoka, Baloo 2.

## 3. Motion and animation stack [measured unless noted]

Phantom.com today is **Remix (React) + vanilla-extract CSS + Sanity CMS**. (The 2023 build was Next.js + Emotion + Jotai, per Bakken & Bæck; it has since been rebuilt.) Motion libraries found in the shipped bundles:

| Library | Evidence | Used for |
|---|---|---|
| **Framer Motion** (`framerAppearId`, projection/layout code in `phantom-ui` bundle) | Scroll-linked and spring UI motion |
| **Rive** (`@rive-app/canvas` 2.29.3, `RiveFile`, `useRive`) | Interactive/state-machine mascot and illustration animations |
| **Lottie** (`@lottiefiles/dotlottie-web` 0.49.0 + a set of `.lottie` files at `/_web_platform_assets/lottie/…`) | Ghost mascot states |
| **Embla Carousel** | Card carousels |
| **hls.js** + MP4/WebM served through Sanity and Cloudflare media transforms | Hero and section "illustrations" are actually pre-rendered **videos** |
| recharts, live price data | Token charts |
| *Not found:* GSAP, ScrollTrigger, Three.js, Lenis | The 3D look is baked into video, not live WebGL |

**Ghost mascot Lottie states** (each in `white` and `purple` variants): `idle`, `idle-with-intro`, `bounce`, `wink`, `hearts`, `success`, `successBounce`, `incorrect`, plus `coin`, `star1`, `star2`, `monad` (token/sparkle variants). Example file: `idle-with-intro` = 500×500, 30 fps, 960 frames (32 s loop). Those files are Phantom's IP and are **not** committed. The `coin` / `star1` / `star2` names pointed at paths that were not found.

**Spring configs found** (Framer Motion, in app code):
- `stiffness 160, damping 15, mass 0.7`: mascot/element entrance (bouncy)
- `stiffness 100, damping 15`: softer follow-up
- `stiffness 80, damping 18, mass 0.3`: floaty settle
- `stiffness 300, damping 20` with `scale .4 → 1`, `delay .2`, `duration .6`: pop-in
- `stiffness 600, damping 75, mass 0.5`: **stiff, heavily damped spring that smooths scroll position** (scroll-linked parallax with no wobble)
- `stiffness 50, damping 10`: slow, loose width/line draw-in
- Overshoot ease on small UI swaps: `cubic-bezier(.34, 1.56, .64, 1)` at **0.18 s** (back-out)
- Hero "scale in" tween: `duration 1.4 s, ease [.65,0,.35,1], delay .3`

**CSS transitions (frequency-ranked):** the default house ease is `cubic-bezier(.22, 1, .36, 1)` (an easeOutQuint) at **0.4 s** (25 uses). Others: `(.25,1,.5,1)` quart-out at 0.15 s; `(.16,1,.3,1)` expo-out at 0.2–0.8 s; `(.87,0,.13,1)` and `(.76,0,.24,1)` for in-out reveals. Hover and press feedback live at 0.1–0.2 s; section transitions at 0.4–0.9 s. Theme change cross-fades `background-color/color` through tokens.

**Design intent from the motion designer** (agof / Gianluca Alla): "bouncy" mascot behavior is the base for all motion, "blending ease with playfulness, exploration with dynamic movement", used across the logotype, website elements and "surprising scroll interactions." [sourced]

## 4. Illustration and imagery style

Four layers, all consistent:
1. **Ghost mascot, flat-vector, 2-eyes-only, blobby wing-tail.** Animated via Lottie/Rive. Eyes and a tiny sparkle do most of the acting.
2. **Glossy, soft-lit 3D props rendered offline** (credited to artists Martin Nicolausson, Digo Digital, Anton Hjertstedt for the Cash era [sourced]): a **fuzzy felt/wool cloud**, chrome ghost pin, iridescent rainbow-holographic card, gem, padlock, handshake, coins with the ghost stamped on. Soft depth of field, subtle noise.
3. **UI "glass" cards** floating over color-gradient backdrops, with **four-point sparkle stars** in lime/yellow as punctuation. Rounded rectangles at radius 16–32px.
4. **Flat graphic stickers/blobs**: pastel ellipses and swooshes on cream, thick bands and ribbons (hero loop), "stickers" with white outline.
- Backdrops: single-hue gradients (blue, peach/coral, pink, lavender, lemon) with a big organic shape. Each product module gets its own hue.
- Whole thing is delivered as **MP4/WebM** (25+ clips on the home page, 524×700 up to 1632×886, mostly 2–8 s loops, 1.9–16 s). The clips were not committed. Confirmed remote examples:
  - `7ec560…mp4` (1632×886, 16.5 s): hero loop. Ribbon swoosh, then candlestick chart, then cloud/ghost/balance-card scene.
  - `6d637b…mp4`: blue/purple gradient, fuzzy cloud, glass "My Balance $18,207.41" card, gem, sparkles.
  - `64646a…mp4`: tilted Trending table in a dark scene.
- Brand story: Phantom's blog says the refresh aimed to be "friendly, trustworthy, and approachable," and make "crypto a fun and inviting place for everyone." [sourced]

**Compare with Avi's PFP:** Phantom's mascot is flat, minimal, no outlines. Its *props* are glossy 3D. Avi wants **outlined, warm, hand-drawn-feeling** objects. That means the Phantom approach to copy is the *system* (one character + glossy props + glass UI + sparkles + per-module hues), not the rendering.

## 5. Layout and structure (homepage)

Section order [measured from HTML]:
1. **Floating pill nav**: Logo, then a centered white pill (Features / Learn / Explore / Company / Developers / Support), search circle, lavender "Download" pill. Nav floats; page bg is lavender.
2. **Hero card** inset in a big **dark rounded rectangle** (radius ~32px **[inferred]**) with floating token coins drifting around and a huge ring in `#3C315B`-ish. Eyebrow "Where the world trades" → 96–150px H1 → one big pale-lavender pill CTA "Download Phantom".
3. **"Trading tools for everyone"** (feature block: Trading, Trending, Prediction Markets, Perps, Terminal) in a colored card.
4. **"Spend, Send, & Save"** (Move money, card, Apple/Google Pay).
5. **"Controlled by you, secured by us"** (security: self-custody, 24/7 support, scam detection, Ledger).
6. **Social proof**: "Trusted by a community of 20+ million users." / "It's more than a wallet."
7. **"Get started." → "Download Phantom."** (big QR/download panel)
8. Legal fine print, newsletter, footer links.
- **Stacking sticky cards:** each major section is a full-width rounded card with `position: sticky; top: 105px; padding-top ~170px`, so cards pile on top of each other as you scroll, each with a different color from the palette in §1. [measured CSS; behavior inferred from it]
- **Sections are short: one H2, one-line sub-bullets, one big visual.** Copy is plain and benefit-first.
- Breakpoints: 1279 / 1023 / 767px. Mobile type drops hard (150 → 48px).
- Radii in the CSS (counts): 16px ×33, 24px ×23, 32px ×13, 8px ×10, pills (9999px) ×9.

## 6. The design story (who made it)

- **Brand + website:** Bakken & Bæck (Oslo/Amsterdam studio). Phantom's first-ever rebrand, announced 21 Jun 2023: new logo, color palette, typeface, "even friendlier ghost." [sourced: phantom.com blog]
- **Mascot/motion behavior:** Gianluca Alla (agof): "dynamic and bouncy nature of the mascot serves as the basis to define motion across…logotype, website elements, and surprising scroll interactions." [sourced]
- **Typeface:** F37 Foundry, built from F37 Zagma. [sourced]
- **Phantom Cash era (Sep 2025):** B&B added "an expansive multi-toned gradient colour system, a suite of graphic stickers and 3D illustration paired with playful motion," "bolder, more declarative typographic approach," and a Cash-specific wordmark/type. [sourced: bakkenbaeck.com/case/phantom]
- Caveat: a page at `ninjadesignstudio.com/work/phantom/` claims a "2024 Phantom rebrand." It contradicts Phantom's own blog. I'm treating it as **unreliable and excluded**. The Dribbble "PHANTOM LAND" shot (Jamie Nicoll, 2018) is a **different** Phantom. Excluded.

## 7. Video and clip references (verified)

Verified = YouTube oEmbed returned title+author and watch page returned 200 with duration; other sites returned HTTP 200 and expected title. All YouTube items are from the official **Phantom** channel (`youtube.com/@phantom-app`).

**Official Phantom videos (best first)**
1. **Meet Phantom Cash** (27 s, 30 Sep 2025): https://www.youtube.com/watch?v=kOZ3sOu3AN0. Best single reference for the *new* look. Kinetic sticker-style headlines on gradients, 3D handshake (~0:05 per Cutmap), tilting phone UI (~0:09), "This is New Money" end. Also on X: https://x.com/phantom/status/1973035201950617617 (URL given in Phantom's own Reddit-posted announcement).
2. **Introducing Phantom Terminal** (25 s, 18 Nov 2025): https://www.youtube.com/watch?v=GAPnq9mSXdU. Dark, dense pro-trading UI motion. Closest to Avi's "trading/analyze" tone.
3. **Introducing Phantom Perps** (28 s, 8 Jul 2025): https://www.youtube.com/watch?v=I7ntqKpi_Ic. The long/short coral-vs-dark UI.
4. **Introducing Phantom Prediction Markets** (47 s, 9 Jan 2026): https://www.youtube.com/watch?v=75CqzrFI1Eg. Longest feature film; pace and one-word captions.
5. **Your wallet just got social** (24 s, May 2025): https://www.youtube.com/watch?v=B6Kn_BvbtWM. Social-feed UI and sticker bubbles (a direct analogue to "X sentiment" as content).
6. **Swapping in Phantom just got more fun** (20 s, Dec 2024): https://www.youtube.com/watch?v=rlO3qpFyqFM. Playful micro-interaction pacing, small and tight.
7. **Introducing Bitcoin on Phantom** (24 s, May 2024): https://www.youtube.com/watch?v=KWp7JFGNgl4. Older (pre-Cash) palette. Good for seeing the evolution.
8. **Introducing Phantom Usernames** (25 s, Sep 2024): https://www.youtube.com/watch?v=OP5yioHTd_U. Typographic UI motion.
9. **Introducing Base on Phantom** (24 s, Oct 2024): https://www.youtube.com/watch?v=SBdOaGUiX4w
10. **Life at Phantom** (4:19, Feb 2025): https://www.youtube.com/watch?v=NeVhskpY3k4. Culture/tone, not motion.
11. **How to use Phantom Trading Terminal** (6:28, Dec 2025): https://www.youtube.com/watch?v=EJnVuTDsgBY. Screen-recording walkthrough.

**Frame-by-frame analysis of Phantom films (third party, free tier)**
12. **Cutmap: Meet Phantom Cash breakdown** (16 beats, 5 hard cuts, 30 fps; beat timecodes): https://cutmap.co/v/phantom-meet-phantom-cash
13. **Cutmap: Multichain launch film** (48 s, 20 beats, 15 hard cuts): https://cutmap.co/v/phantom-multichain-launch-film
14. **Cutmap: Terminal launch film** (25 s, 19 beats): https://cutmap.co/v/phantom-terminal-launch-film
15. **Cutmap: all 8 Phantom films** index: https://cutmap.co/brand/phantom
16. **Refs: Phantom Cash two-promise launch film**: https://refs.video/v/1973035201950617617 and the archive of 10 Phantom launch films: https://refs.video/archive?brand=phantom. (Two other refs.video film pages returned HTTP 403 to curl, so I'm not listing them.)

**Phantom's own site clips (direct MP4s, looping, 200 OK):**
17. Hero loop (1632×886, 16.5 s): https://sanity-proxy-v2.phantom.app/files/3nm6d03a/production/7ec560540b705bf55e1c877bde2af738fc0eb468.mp4
18. Cloud + glass "My Balance" card: https://sanity-proxy-v2.phantom.app/files/3nm6d03a/production/6d637b70d386ac3f26458b7692ae43b8bfffd9d3.mp4
19. Trending table in perspective: https://sanity-proxy-v2.phantom.app/files/3nm6d03a/production/64646a33f6fea1b18807ffc0aa68b4b639ba68ae.mp4
(A local URL list and the MP4 files were left out of the repo. The three clips below are the ones cited.)

**Design-story pages**
- Phantom brand-identity blog: https://phantom.com/learn/blog/introducing-phantom-s-new-brand-identity
- Bakken & Bæck case study: https://bakkenbaeck.com/case/phantom (and the Cash case: https://bakkenbaeck.com/case/cash)
- agof / Gianluca Alla motion: https://www.a-g-o-f.com/phantom
- F37 Foundry typeface page: https://f37.com/modifications/phantom
- Phantom Cash launch post: https://phantom.com/learn/blog/introducing-phantom-cash; Cash page: https://phantom.com/cash
- UI flow recordings: https://pageflows.com/post/desktop-web/onboarding/phantom/ (web onboarding), https://pageflows.com/ios/products/phantom/ (iOS)

**Checked and dropped:** a Dribbble "Phantom Intro Animation" shot (https://dribbble.com/shots/25597558-Phantom-Intro-Animation) returns a bot-challenge page (HTTP 202) and I couldn't confirm what it shows; a Rive community file "Mascot Animation" (not Phantom; description is "testing"); 24vids.com mirrors (403). I found no Awwwards/Godly/Land-book entry I could verify for phantom.com.

## 8. Stealable principles (for Avi)

1. **One loud brand hue, held against warm off-white and near-black.** Phantom = `#AB9FF2` lavender + `#FFFDF8` cream + `#1C1C1C` ink. Avi equivalent: coral hoodie as the one loud hue, teal (glasses) as the secondary, cream paper bg, ink. Never pure `#FFF` / `#000`.
2. **Give every module its own pastel card color, but share text colors.** 11 background tones, only two text colors. Cheap way to make a long page feel like a toy box instead of one flat theme.
3. **A single mascot with a *vocabulary* of states** (idle, wink, hearts, bounce, success, incorrect), each shipped in two color variants and triggered by product events. For Avi: cartoon Avi *is* the UI feedback (trade won/lost, scanning X, thinking).
4. **Bouncy motion with a rule: springs for characters, smooth quint-out for UI.** Characters: stiffness ~160 / damping ~15 / mass ~0.7 (overshoots). UI: `cubic-bezier(.22,1,.36,1)` at 0.4 s. Scroll parallax: stiff + heavily damped (600/75/0.5) so it feels glued, not floaty. Hover/press 0.1–0.2 s.
5. **Sticky stacked cards for storytelling.** Each section is a rounded card that pins at ~105px and gets covered by the next one. One idea per card, one H2 + a short list + one big visual. Easy to build, feels premium.
6. **Headlines at regular weight, huge and tight (−0.025em, ~0.9–1.1 line-height), sentence case.** Big and calm beats big and bold.
7. **Bake the expensive visuals into short looping video; keep the UI live.** Phantom ships 3D renders as 2–16 s MP4/WebM loops, and only mascot/charts are live. You get "3D" polish with no WebGL cost. For Avi: generate/illustrate the cartoon scenes, then loop them.
8. **Use sparkles/stickers as punctuation, and put real-looking data on glass cards floating in the art** (balance card, trending table). It makes the product feel real. For Avi: floating glass cards with live-looking sentiment scores, token tickers, "X post → signal" chips.
9. **Thick white sticker outline on headlines** (Phantom Cash). This is the one place Phantom already speaks Avi's outline language.

## 9. What NOT to copy

- Don't copy the lavender + ghost. It's their identity. WithAvi needs its own hue (coral/teal) and its own character (Avi).
- Don't copy the proprietary Phantom / F37 Zagma font or the Lottie/mascot files. Pick a different grotesque.
- Don't copy the wallet/fintech sales structure (download CTA, QR, legal block). WithAvi is a vision showcase, not a download funnel.
- Don't go glossy-3D for everything. Phantom's props are clean CG renders with no outlines, which is the opposite of Avi's PFP. Converting them straight to "AI 3D blobs" is exactly the slop to avoid. Hand-direct the outlined, warm look.
- Don't make the page mostly dark with neon "crypto" glow just because it's trading. Phantom's trick is pastel + cream with dark only for the trading UI itself.
- Don't copy the generic crypto signals Phantom *avoids*, either: stock candlestick backgrounds, "to the moon" energy.
- Phantom's site has some animation that only works as video loops; don't try to rebuild their 3D scenes in live WebGL.
- **Licensing:** Phantom's fonts, Lottie, video, and bundles are not in this repo. They were reference only.

## 10. Open questions / not verified

- The exact on-scroll choreography (when springs trigger) wasn't observed live: headless Chrome didn't fire the scroll-reveal sections. The spring values above are real; their pairing to specific elements is **inferred** except where noted.
- Corner radius of the hero card (32px) and nav pill size are **inferred** from CSS radius frequency + screenshot.
- Only phantom.com home and /cash were pulled in full. Subpages (/download, /learn, /explore) share the same bundle.
- I did not find Awwwards / Godly / Land-book entries for the current site.

## Sources
Every external source cited above, as a link.
- [www.youtube.com/watch?v=kOZ3sOu3AN0](https://www.youtube.com/watch?v=kOZ3sOu3AN0)
- [x.com/phantom/status/1973035201950617617](https://x.com/phantom/status/1973035201950617617)
- [www.youtube.com/watch?v=GAPnq9mSXdU](https://www.youtube.com/watch?v=GAPnq9mSXdU)
- [www.youtube.com/watch?v=I7ntqKpi_Ic](https://www.youtube.com/watch?v=I7ntqKpi_Ic)
- [www.youtube.com/watch?v=75CqzrFI1Eg](https://www.youtube.com/watch?v=75CqzrFI1Eg)
- [www.youtube.com/watch?v=B6Kn_BvbtWM](https://www.youtube.com/watch?v=B6Kn_BvbtWM)
- [www.youtube.com/watch?v=rlO3qpFyqFM](https://www.youtube.com/watch?v=rlO3qpFyqFM)
- [www.youtube.com/watch?v=KWp7JFGNgl4](https://www.youtube.com/watch?v=KWp7JFGNgl4)
- [www.youtube.com/watch?v=OP5yioHTd_U](https://www.youtube.com/watch?v=OP5yioHTd_U)
- [www.youtube.com/watch?v=SBdOaGUiX4w](https://www.youtube.com/watch?v=SBdOaGUiX4w)
- [www.youtube.com/watch?v=NeVhskpY3k4](https://www.youtube.com/watch?v=NeVhskpY3k4)
- [www.youtube.com/watch?v=EJnVuTDsgBY](https://www.youtube.com/watch?v=EJnVuTDsgBY)
- [cutmap.co/v/phantom-meet-phantom-cash](https://cutmap.co/v/phantom-meet-phantom-cash)
- [cutmap.co/v/phantom-multichain-launch-film](https://cutmap.co/v/phantom-multichain-launch-film)
- [cutmap.co/v/phantom-terminal-launch-film](https://cutmap.co/v/phantom-terminal-launch-film)
- [cutmap.co/brand/phantom](https://cutmap.co/brand/phantom)
- [refs.video/v/1973035201950617617](https://refs.video/v/1973035201950617617)
- [refs.video/archive?brand=phantom](https://refs.video/archive?brand=phantom)
- [sanity-proxy-v2.phantom.app/files/3nm6d03a/production/7ec560540b705bf55e1c877bde2af738f...](https://sanity-proxy-v2.phantom.app/files/3nm6d03a/production/7ec560540b705bf55e1c877bde2af738fc0eb468.mp4)
- [sanity-proxy-v2.phantom.app/files/3nm6d03a/production/6d637b70d386ac3f26458b7692ae43b8b...](https://sanity-proxy-v2.phantom.app/files/3nm6d03a/production/6d637b70d386ac3f26458b7692ae43b8bfffd9d3.mp4)
- [sanity-proxy-v2.phantom.app/files/3nm6d03a/production/64646a33f6fea1b18807ffc0aa68b4b63...](https://sanity-proxy-v2.phantom.app/files/3nm6d03a/production/64646a33f6fea1b18807ffc0aa68b4b639ba68ae.mp4)
- [phantom.com/learn/blog/introducing-phantom-s-new-brand-identity](https://phantom.com/learn/blog/introducing-phantom-s-new-brand-identity)
- [bakkenbaeck.com/case/phantom](https://bakkenbaeck.com/case/phantom)
- [bakkenbaeck.com/case/cash](https://bakkenbaeck.com/case/cash)
- [www.a-g-o-f.com/phantom](https://www.a-g-o-f.com/phantom)
- [f37.com/modifications/phantom](https://f37.com/modifications/phantom)
- [phantom.com/learn/blog/introducing-phantom-cash](https://phantom.com/learn/blog/introducing-phantom-cash)
- [phantom.com/cash](https://phantom.com/cash)
- [pageflows.com/post/desktop-web/onboarding/phantom/](https://pageflows.com/post/desktop-web/onboarding/phantom/)
- [pageflows.com/ios/products/phantom/](https://pageflows.com/ios/products/phantom/)
- [dribbble.com/shots/25597558-Phantom-Intro-Animation](https://dribbble.com/shots/25597558-Phantom-Intro-Animation)
