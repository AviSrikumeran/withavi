---
title: AI slop never-do blacklist
date: 2026-11-28
summary: Merged pre-ship blacklist of unexamined AI-UI defaults. A tell is the bundle, not any single rounded card. WithAvi's outlined character and coral/teal/brown palette are choices, not slop.
status: reference
---

# WithAvi.com — AI slop "never do" blacklist

Researched Saturday, Nov 28, 2026 (America/Chicago).  
Only sources with verified URLs are cited. The merged list at the end is a **bias corrector**, not a religious ban: almost every source says the tell is using these as unexamined defaults. If the WithAvi brief itself asks for bouncy mascot motion, thick outlines, or a coral hoodie palette, that is a choice — not slop.

**The test, repeated across sources:** *Is this the most probable output, or a committed choice for this brief?* The AI look is the *bundle* of defaults with nothing compensating. One rounded card or one sans-serif is fine. Ten of these at once, with no point of view, is slop.

---

## Sources (verified)

### Official / first-party

1. **Anthropic `frontend-design` skill** (current, 2026)  
   Author: Anthropic.  
   URL: https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md  
   Concrete tells: cream/#F4F1EA + high-contrast serif + terracotta/#D97757 accent (Claude's own interaction color); near-black + acid-green or vermillion; broadsheet hairline / zero-radius / newspaper columns; SaaS-card kit (identical rounded cards, one radius, same `rgba(0,0,0,.1)` shadow, decorative gradient washes); template chrome (tracked-out ALL-CAPS eyebrows, `A · B · C` middle-dot meta, `WORD — fragment` em-dash labels, tinted near-black `#0B0B0B`/`#111`, mono data labels, `→` on links/buttons); accenting a single word in a headline; all-caps labels; unnecessary typographic labels above content; `01 / 02 / 03` markers unless the content is actually a sequence; hero as "big number + small label + supporting stats + gradient accent"; fade-and-slide-up on every section and hover transitions on every card; salesy or clever-instead-of-clear copy (`Submit` instead of a specific verb).

2. **Anthropic, "Improving frontend design through Skills"** (older published guidance that still names the 2024 fingerprint)  
   Author: Anthropic / Claude.  
   URL: https://claude.com/resources/articles/improving-frontend-design-through-skills  
   Concrete tells: Inter / Roboto / Arial / system fonts; purple gradients on white; predictable layouts; cookie-cutter components; also warns that after you ban Inter, models converge on **Space Grotesk**. Companion notebook: https://github.com/anthropics/claude-cookbooks/blob/main/coding/prompting_for_frontend_aesthetics.ipynb

3. **Alex Saint, "Anthropic's anti-slop skill is 1,336 words…"**  
   Author: Alex Saint.  
   URL: https://www.alexsssaint.com/blog/anti-slop-skill  
   Useful caveat, not a new list: Inter and purple gradients were the 2024 tell; the *current* skill's defaults have already moved to cream/terracotta, acid-green-on-black, and broadsheet chrome, because models were told not to look generic.

### Checklists, skills, and Cursor/agent rules

4. **Design for AI — Anti-slop principles**  
   Author: Design for AI / yaps.ai.  
   URL: https://design.yaps.ai/docs/principles  
   Tells: purple-to-blue gradients (especially gradient headline text); unsourced blurred blob glow behind the hero; centered hero with a `✨ Introducing…` pill; three identical feature cards (icon in a rounded square, title, two grey lines); emoji as icons or bullets; glassmorphism and glows on everything; one radius + one shadow on every element; Inter at default tracking at every size; grey-on-grey text; copy: Unlock, Supercharge, Seamless, Elevate, Next-generation, leverage, effortless.

5. **`frontend-design-deslop` slop checklist**  
   Author: samber (cc-skills).  
   URL: https://github.com/samber/cc-skills/blob/main/skills/frontend-design-deslop/references/slop-checklist.md  
   Very complete 2022–2026 fingerprint: no purple/indigo/violet gradients or indigo accents (OKLCH H ~250–320) unless the brief demands it; no gradient text; no cream/beige by reflex; no gray text on colored backgrounds; no cyberpunk glowing box-shadows on dark themes; no radial-gradient "spotlight haze"; ban Inter, Roboto, Arial, Open Sans, Lato, system-ui as *primary by reflex*; Space Grotesk, Geist, Instrument Serif are now second-wave tells; no icon-tile feature cards; no hero eyebrow/pill; no `01/02/03` unless sequential; no big italic serif startup hero; no full-sentence display headlines; no side-tab accent border on cards ("the single most recognizable tell"); no hairline + wide shadow together; no card radius >16px (24px+ is unmistakable); no uniform `rounded-2xl`; no decorative glass; no bounce/elastic UI easing; no image-scale-on-hover by default; no decorative grid background; no repeating-gradient stripes; no hand-coded SVG mascot standing in for real art; no stock "people pointing at laptops," orbs, glossy isometrics, corporate Memphis/Alegria, raw Midjourney; no hero+3 cards+testimonials+pricing+CTA as the only structure; no nested cards; no bounce-everything motion; copy bans em-dash overuse, "supercharge / world-class / enterprise-grade," "Not a feature. A platform.," "Build the future of X."

6. **Anti-AI-Slop skill**  
   Author: Krirox.  
   URL: https://github.com/Krirox/anti-ai-slop-skills/blob/main/SKILL.md  
   Tells: purple-to-blue / indigo-to-violet anywhere; glass on a gradient blob; `rounded-2xl` on every element; untouched Tailwind defaults (`slate-900`, `indigo-500`, `emerald-400`, `from-purple-500 to-blue-500`); Inter / Geist / Roboto as the only font; centered hero with huge headline + subtitle + two buttons (gradient primary, outline secondary); stock 3D blobs / isometrics / generated abstract art; Lucide/Heroicons used identically; emoji as section icons (🚀 ⚡ 🎯); drop-shadow + `scale-105` as the only hover; same fade-up on every scroll item; `transition-all duration-300` on every hover; standard SaaS skeleton (nav → hero → 3-feature grid → testimonials → pricing → CTA → footer); fake testimonials; "Trusted by" placeholder logos; Free/Pro/Enterprise with the middle tier highlighted; FAQ nobody asked; floating chatbot bubble; lorem ipsum; Unsplash laptop-pointers; copy: "Transform your workflow with AI-powered…", Seamlessly, Unlock, Revolutionize, Empower, Elevate, Effortlessly, Delve, Unleash, "In the fast-paced digital landscape…", "Whether you're a X or a Y," "Take your X to the next level," "The future of X is here," parallel triplets ("Build faster. Ship smarter. Scale further."), em-dash rhetorical pauses, "Submit" / "Click here" / "Learn more."

7. **Signs of AI design — `design-rules.md` (drop into CLAUDE.md / `.cursorrules` / AGENTS.md)**  
   Author: febbhav.  
   URL: https://github.com/febbhav/signs-of-ai-design/blob/main/design-rules.md  
   Same core palette/type/layout tells, plus: do not fall back to *emerald or cream* just because purple is banned (second-wave defaults); a bento grid is now the same reflex as three cards; do not invent trust content ("Trusted by 5,000+ teams"); no decorative left color strip on ordinary cards (that's for alerts); no fake macOS-traffic-light terminal as a hero unless it is a dev tool showing real output; generated-image tells (warm yellow cast, waxy poreless skin, garbled background text, broken hands); Title Case on every heading/button/label by reflex; "it's not just X, it's Y" pivots.

8. **AI Design Tells (`aidt` linter rules)**  
   Author: hankimis.  
   URL: https://github.com/hankimis/ai-design-tells/blob/main/harness/AI-DESIGN-TELLS.md  
   Named tells: The House Indigo; The v0 Gradient (blue→purple hero/button, "signature of v0/Lovable/Bolt"); Skittles Status (multicolor pill inflation); Inter, Obviously; The Three-Card Trick; Dead Center; One Radius to Rule Them All; The Emoji Reflex; 24px Everywhere; Metronome Sections; shadow-lg, Shipped; Frosted Everything; Box-in-a-Box; Fade-in, Repeat; Build the Future of ___; Get Started, Again; Lorem Shipsum; The Sparkle Tax (Sparkles / Wand / Bot / Brain / Cpu for any AI feature); Powered-by Theatre ("AI-powered," exposing GPT/Claude/OpenAI in the UI); The Insert Dance (generate → preview → Insert). Also: missing focus-visible, no hover/active/disabled states, uneased snaps, 9–11px micro labels.

9. **antislop-ui skill**  
   Author: miqdadbadjuber.  
   URL: https://github.com/miqdadbadjuber/anti-slop/blob/main/skills/antislop-ui/SKILL.md  
   Tells: blue-to-purple / blue-to-cyan / purple-to-pink or full-page glow; glass on navbar+cards+modals+sidebar at once; every element pill-shaped; overly soft shadows so the whole page floats; glow everywhere; decorative background grids; dark mode "for no reason"; too many colors / excessive accent; copy-paste feature cards; bento as default; uniform spacing; "How it works" always 3 steps; "Trusted by" logo bar; "Most Popular" pricing card; demo without a product; 4-column template footer; uniform section rhythm; generic AI icons / default Lucide set; emoji as decoration; small arrows on every button; colored left stripe; AI capsule badges; eyebrow badge that repeats the headline; decorative status dots; large mono headings or extreme-tracked uppercase labels ("HOW IT WORKS"); fake terminal window; illustrations with no connection to the product; invented dashboard metrics; filler activity feeds; endless pulses/loops; stacked template animations; Inter, Geist, Space Grotesk / Geist Mono, JetBrains Mono, Fira Code as *reflex* (not banned if justified).

10. **Every Frame is Code / motion-kit** (motion-specific, from Avi's top bookmark research)  
    Author: kiselas.  
    URL: https://github.com/kiselas/every-frame-is-code  
    Warns that unguided models produce the same screensaver: dark navy background, neon gradient, particles "for atmosphere," everything moving linearly and all at once, text parked on top of objects, crossfades as the only transition.

### X posts that actually list tells

Public search for "AI slop" + design is noisy (low-engagement promo). These are the posts that named concrete tells, with live URLs. Engagement is noted honestly; the `min_likes` operator did not reliably filter.

- **@reshax0 (resha)** — https://x.com/reshax0/status/2119783865296544068 (Nov 9, 2026, 1 like)  
  "You can spot a vibe coded landing page in 5 seconds: purple gradient; one headline word in another colour; a '✨ New' pill on top; 3 icon cards: Fast, Secure, Simple; sparkles icons; everything fades up as you scroll. 4 or more? AI slop."

- **@jagu_builds (Jagrit Chawla)** — https://x.com/jagu_builds/status/2116762530345336869 (Nov 1, 2026)  
  "Every site Claude or ChatGPT builds looks the same. Warm cream background. Inter font. Centered hero. Purple gradient button. Rounded corners everywhere."

- **@yituihi** — https://x.com/yituihi/status/2121677041539949033 (Nov 14, 2026)  
  Names "generic purple-gradient AI slop"; suggests a counter-prompt of monochrome, 1px solid borders, high-contrast type, zero drop shadows.

- **@Dionisselamii** — https://x.com/Dionisselamii/status/2124246724319297825 (Nov 21, 2026, 105 likes / 170 bookmarks)  
  "tired of shipping generic purple gradients"; points at anti-slop UI-reference tools rather than a new list.

- **@TabishHassanDev** — https://x.com/TabishHassanDev/status/2123022731746869387 (Nov 18, 2026)  
  Tested anti-slop skills on one landing page: "3 of 4 builds chose the same fonts and the same 🌱🔥📦 cards."

- **@pstuart** — https://x.com/pstuart/status/2126749832631263459 (Nov 28, 2026)  
  "clean but the tailwind default purple and stock typography is so generic these days its easily confused for AI slop."

---

## Merged "never do" blacklist

Use this as a pre-ship gate for WithAvi.com. Items marked **(second wave)** are what models reach for *after* you ban the 2024 defaults.

### Color

- No purple / indigo / violet gradients, and no indigo-500 / violet-500 as the "modern" accent unless the brief truly demands that hue. This is the loudest 2024–2025 tell (v0 / Lovable / Bolt / Tailwind reflex).
- No purple-to-blue, blue-to-cyan, or purple-to-pink as a page- or button-level signature. No gradient fills on headlines or metrics.
- Do not "fix" purple by falling back to **(second wave)** emerald, cream/#F4F1EA, or terracotta/#D97757 (Claude's own accent — it now reads as a tell on a client brief), or to near-black + acid-green / vermillion.
- No unsourced blurred color blob, radial-gradient spotlight, or full-page glow behind the hero. Light needs a visible source (a horizon, a lit edge, a real object).
- No timid rainbow of equal-weight hues. One neutral family (warm paper/ink, cool zinc, or true black) + at most one or two accents, used on purpose. All body text passes WCAG AA. No grey text on a grey or colored background (use a darker, desaturated sibling of the same hue).
- No "skittles" status pills (amber + blue + red + green all at once). Limit status color; reserve a bright pill for a real alert.
- On dark themes: no default glowing colored box-shadows, no straight inversion to `#000` / `#FFF`, no neon-on-near-black unless the product actually is a dark developer tool.
- Do not scatter raw Tailwind `*-500` utilities with no semantic tokens (`--color-action`, etc.).
- Untouched default palettes are a tell: `slate-900`, `indigo-500`, `emerald-400`, `from-purple-500 to-blue-500`, or a shipping-fresh shadcn theme.

### Type

- Do not default to Inter, Roboto, Arial, Open Sans, Lato, or `system-ui` as the only / primary face. If Inter is used, it must be a decision (real scale + optical tracking), not the absence of one.
- **(Second wave)** Space Grotesk, Geist, and Instrument Serif are now themselves convergence fonts. Geist Mono / JetBrains Mono / Fira Code as "hacker flavor" for body copy is the same reflex. Large monospace headings are a tell.
- Do not set the whole page in one family at one weight, or in only one or two sizes. Build a real modular scale. Display type should be optically tracked (tight, but not crushed past the letter's shape; sources cluster around about −0.02em to −0.06em on large headlines).
- Do not accent a single word in a headline (one word italic, bold, or a different color). This is called out in Anthropic's current skill *and* in @reshax0's "5-second" list.
- No tracked-out ALL-CAPS eyebrow / kicker / pill label above every heading, especially a `✨ Introducing…` or `✨ New` chip that restates the headline.
- No unnecessary typographic labels above content; no `WORD — fragment` em-dash labels; no `A · B · C` middle-dot meta strings as chrome; no `→` tacked onto every link and button.
- No big italic serif display headline as the default startup-hero move. No full-sentence headline blown up to display size.
- No long passages in all caps. No 9–11px micro-labels under a giant headline (floor ~12px, body 15–18px, measure roughly 45–80 characters, not centered body copy).
- Tinted near-black (`#0B0B0B`, `#111`) standing in for black, plus a mono face on every small label, is current template chrome.

### Layout

- Do not ship the template waterfall as the only structure: nav → centered hero → logo wall → three feature cards → testimonials → stats row → pricing → FAQ → footer CTA. Cut, reorder, or replace sections to fit *this* story.
- Do not default to a centered hero: oversized headline, vague subtitle, two buttons (gradient "Get Started" + ghost "Learn More"), gradient orb behind. Center-everything composition ("Dead Center") is the path of least resistance.
- No "three identical cards": icon in a rounded square, title, two grey lines, labels like Fast / Secure / Simple. A **bento grid is now the same reflex** — it does not count as escaping this. "How it works" does not have to be three steps. `01 / 02 / 03` only if the content is truly a sequence.
- No hero-metric triptych by reflex (big number, small label, three supporting stats, gradient accent).
- No identical same-sized card grid as the only device; no cards nested inside cards ("Box-in-a-Box"); no "Most Popular" middle pricing tier + Free/Pro/Enterprise as automatic structure; no 4-column template footer; no uniform section padding ("Metronome Sections") or the same 24px padding on every card.
- No side-tab / left-edge colored stripe on ordinary cards (samber calls this the single most recognizable visual tell; it belongs on semantic alerts, not feature cards).
- One border-radius and one shadow on everything is a tell. So is blob-rounding (card radius past ~16px; 24px+ is unmistakable) and making every element a pill. Vary radius by role (e.g. pill buttons, tighter cards). Do not pair a hairline border *and* a wide diffuse `shadow-lg` / `rgba(0,0,0,.1)` on the same element — pick an edge or an elevation.
- Decorative glassmorphism (backdrop-blur on navbar + cards + modals + sidebar) flattens hierarchy. Glass is an accent, at most one or two surfaces, and only when there is a real layering problem.
- No decorative background grid or repeating-gradient stripes unless the page is actually a canvas, map, or measurement tool.
- Do not invent trust: no "Trusted by 5,000+ teams," no placeholder logo walls, no fake testimonials or stock avatars. Leave the section out until the content is real.
- Standard dashboard chrome (sidebar + stat row + chart + table, invented metrics, filler activity feeds) is the app-world version of the same template.

### Motion

- No identical fade-and-slide-up (or `transition-all duration-300`) on every section, card, and scroll entrance. One orchestrated page-load moment beats scattered effects.
- No "animate everything." No image-scale-on-hover (`scale-105`) as the only hover. No drop-shadow + scale as the only interactive state.
- Bounce / elastic easing on *generic UI chrome* (menus, cards, buttons) is listed as a slop tell. (This is not a ban on WithAvi's brief: Phantom-like springy *character* motion is a directed choice. Don't put bounce on every card.)
- Do not animate width/height/top/left/box-shadow; prefer transform and opacity. Don't start popovers from `scale(0)` in the center — originate from the trigger. Exit animations should exist where entrances do.
- No decorative pulse on a status that isn't changing; no fake blinking caret on static copy; no auto-scrolling marquee/ticker; no endless loops.
- Honor `prefers-reduced-motion` (swap to a fade, don't just zero everything, and never leave content at `opacity: 0` waiting on a handler that might not run).
- Unguided "cinematic" motion also slops into: dark navy, neon gradients, atmosphere-only particles, everything moving linearly and at once, text over objects, crossfades as the only cut.

### Iconography / illustration

- No emoji as icons, bullets, or section marks in product UI (🚀 ⚡ 🎯 ✨). No sparkle / wand / bot / brain / cpu icon as the generic "AI" mark ("The Sparkle Tax").
- Do not use the same five Lucide/Heroicons/shadcn defaults, unmodified, for unrelated concepts (Sparkles = AI, Zap = fast, Shield = secure). One grid, one stroke, one corner radius — or no icons at all.
- No stock people-pointing-at-laptops, Unsplash filler, floating orbs, glossy isometric tech, corporate Memphis / Alegria figures, or raw default-Midjourney (warm yellow cast, waxy skin, garbled text, broken hands).
- No stock 3D blobs or generated abstract art behind the hero "for atmosphere."
- No fake macOS traffic-light terminal window as the hero unless this really is a developer tool showing *real* output.
- No hand-coded SVG mascot or scene standing in for real art when the brief has a real character. For WithAvi this cuts the other way: use Avi's actual PFP language (thick outlines, cartoony-but-real, coral hoodie, teal glasses) — not a generic ghost, not a sparkle bot, not a Midjourney mascot.
- Don't expose "Powered by Granite / GPT / Claude" as marketing chrome. Users care what Avi *does*.

### Copy

- Banned (or "rewrite unless you can defend it") filler: unlock, unleash, supercharge, seamless / seamlessly, elevate, empower, revolutionize, transform, effortlessly, leverage, enable, facilitate, delve, robust, world-class, enterprise-grade, next-generation, "in today's / the fast-paced digital landscape," "whether you're a X or a Y," "take your X to the next level," "the future of X is here," "unlock the power of," "transform your workflow with AI-powered…," "AI-powered," "all-in-one platform," "Build the future of ___."
- No parallel-structure triplets that could sit on any site: "Build faster. Ship smarter. Scale further." / "Fast. Secure. Simple."
- No "it's not just X, it's Y" / "Not a feature. A platform." aphoristic cadence at the end of every section.
- No em-dash overuse (the ChatGPT signature) or three em-dashes in one sentence.
- No lorem ipsum or obviously fake data (John Doe, johndoe@example.com, invented dashboards). Use specific, plausible content, or honest placeholders ("Your name").
- No generic CTAs as the only actions: "Get Started," "Learn More," "Submit," "Click here." A CTA says what happens: "Save changes," "Trade with Avi," etc. Keep the same verb through the flow.
- No Title Case on every heading, button, and label by reflex. Pick a case system (sentence case is the usual "human" default) and stick to it.
- No repeating the same message across label, sublabel, helper, and hint. Say it once.
- Errors don't apologize and are never "Something went wrong." Empty states are not "No items yet ✨."
- Voice test: if it could appear unchanged on a competitor's site, or sounds like a press release, rewrite it in a person's voice — specific numbers, named subjects, concrete verbs, dated claims.

### States and craft (the fastest way to *not* look generated)

- Always design hover, focus-visible, active, disabled, loading, empty, and error — not just the happy path. Missing states are a craft tell.
- Buttons ranked by importance (one primary), not painted by semantic color.
- Visible keyboard focus, 44px-class touch targets, no hover-only actions, no horizontal overflow at 320px.
- One memorable signature move, everything else quiet. "Before leaving the house, remove one accessory."

---

## How this maps to WithAvi.com

Avi already asked for the opposite of the median: Phantom-level playful motion, a cartoony-but-real character (his PFP), thick outlines, warm skin, teal glasses, coral hoodie — not Inter-on-purple, not a generic sparkle-AI landing page.

Safe translation of the blacklist to this brief:

- Steal Phantom's *discipline* (one mascot language, custom type, motion with a source), not its clichés, and not Bakken & Bæck's Phantom Sans / purple-ghost kit as a copy.
- Springs and squash belong on **Avi the character**, not on every card hover.
- Do not "AI-ify" the product with sparkle icons, "AI-powered" eyebrows, or a cream/terracotta Claude-look residual. Granite 4.2 is the engine, not the brand decoration.
- Write like Avi, not like a SaaS template: collect / trade / analyze with Avi, in concrete language.

## Sources
Every external source cited above, as a link.
- [github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
- [claude.com/resources/articles/improving-frontend-design-through-skills](https://claude.com/resources/articles/improving-frontend-design-through-skills)
- [github.com/anthropics/claude-cookbooks/blob/main/coding/prompting_for_frontend_aestheti...](https://github.com/anthropics/claude-cookbooks/blob/main/coding/prompting_for_frontend_aesthetics.ipynb)
- [www.alexsssaint.com/blog/anti-slop-skill](https://www.alexsssaint.com/blog/anti-slop-skill)
- [design.yaps.ai/docs/principles](https://design.yaps.ai/docs/principles)
- [github.com/samber/cc-skills/blob/main/skills/frontend-design-deslop/references/slop-che...](https://github.com/samber/cc-skills/blob/main/skills/frontend-design-deslop/references/slop-checklist.md)
- [github.com/Krirox/anti-ai-slop-skills/blob/main/SKILL.md](https://github.com/Krirox/anti-ai-slop-skills/blob/main/SKILL.md)
- [github.com/febbhav/signs-of-ai-design/blob/main/design-rules.md](https://github.com/febbhav/signs-of-ai-design/blob/main/design-rules.md)
- [github.com/hankimis/ai-design-tells/blob/main/harness/AI-DESIGN-TELLS.md](https://github.com/hankimis/ai-design-tells/blob/main/harness/AI-DESIGN-TELLS.md)
- [github.com/miqdadbadjuber/anti-slop/blob/main/skills/antislop-ui/SKILL.md](https://github.com/miqdadbadjuber/anti-slop/blob/main/skills/antislop-ui/SKILL.md)
- [github.com/kiselas/every-frame-is-code](https://github.com/kiselas/every-frame-is-code)
- [x.com/reshax0/status/2119783865296544068](https://x.com/reshax0/status/2119783865296544068)
- [x.com/jagu_builds/status/2116762530345336869](https://x.com/jagu_builds/status/2116762530345336869)
- [x.com/yituihi/status/2121677041539949033](https://x.com/yituihi/status/2121677041539949033)
- [x.com/Dionisselamii/status/2124246724319297825](https://x.com/Dionisselamii/status/2124246724319297825)
- [x.com/TabishHassanDev/status/2123022731746869387](https://x.com/TabishHassanDev/status/2123022731746869387)
- [x.com/pstuart/status/2126749832631263459](https://x.com/pstuart/status/2126749832631263459)
