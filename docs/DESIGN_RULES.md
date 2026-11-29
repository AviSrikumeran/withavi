# WithAvi.com design rulebook

Version 1.0.0. Compiled Saturday, November 28, 2026, America/Chicago.  
This file is the single source of truth. Tokens live beside it in `tokens.css` and `tokens.json`.

How to use it: any agent or tool (Cursor, Codex, Grok Bot, or a person) must read this file before designing, illustrating, writing, or generating UI for WithAvi.com. A new solution has to pass the pre-ship checklist in §8. If a new idea fights a hard rule, change the idea, not the rulebook, unless Avi amends the rulebook himself. The four story beats may be reordered later; remapping moods to a new flow is allowed, inventing a new visual system is not.

Companion files:

- `shared/tokens.css`
- `shared/tokens.json`
- `frontend/public/avi-pfp.png` (character reference)
- `docs/research/phantom-teardown.md`
- `docs/research/x-findings.md`
- `docs/research/ai-slop-blacklist.md`

---

## 1. Purpose and north star

WithAvi.com is a showcase of a private project, not a product. Visitors watch; they do not use, sign up, or download. The project is Avi, Avinash's personal agent, running IBM Granite 4.2 (8 billion parameters) to trade meme coins on Phantom. It builds a live pipeline that turns X posts into quantified, ranked, archived signals and reads them alongside market data. The site exists so people can see that vision: you collect with Avi, trade with Avi, analyze with Avi, even though the system itself stays his. The north star is calm in a predatory market. Crypto is unregulated and easy to dress as a casino. Professional brokerages bury people in noise. Phantom feels like cloud nine because it is simple, warm, and quiet. Avi borrows that system (cream and ink, one loud hue, huge regular-weight headlines, sticky stacked cards, a mascot with moods, springs for the character and a smooth quint-out for the UI, pre-rendered loops for expensive visuals, sticker outlines on headlines) and spins it around the Avi character and his PFP palette. The site should lower a visitor's heart rate, then show them the 10% of the work that actually matters.

---

## 2. Hard rules

Rules are MUST or NEVER. They are numbered so a checklist can point at them. Avi chose the original never-do list; the rest is the merged anti-slop blacklist plus the Phantom-system decisions already locked with him.

### What this is

1. **MUST** treat the site as a showcase of a private project. Visitors watch. They do not trade, sign up, or receive an account.
2. **NEVER** ship a signup, download, “Get started,” “Get started free,” “Book a demo,” QR-to-app, or app-store CTA. An in-page control like “Watch how it works” that scrolls to a story beat is allowed. A button that pretends this is a product is not. This is also rule #23 from the working notes.
3. **MUST** keep the north star visible in every decision: calm in a predatory market. If a choice raises the heart rate (flash, hype, alarm, noise), it is wrong even if it looks “crypto.”
4. **MUST** emulate Phantom's *system* (see §1 and §3–§6) as closely as possible, spun around Avi and the PFP palette.
5. **NEVER** copy Phantom's lavender, ghost, proprietary fonts (Phantom / F37 Zagma / PhantomCash), Lottie or Rive mascot files, or any asset under Phantom's proprietary asset dump (not in this repo). Those files are for study only.

### Color and material

6. **MUST** use the token palette in `tokens.css` / `tokens.json`. Do not invent new hex values. If a new value is truly required, Avi amends this file first.
7. **MUST** put the full PFP trio on any composed screen: coral (`#F05454`), teal (`#556D59`), and warm brown (skin `#AB6626` and/or hair `#382D17`), plus thick ink outlines. This is how we escape the 2026 slop default of cream plus a single terracotta or generic warm accent.
8. **NEVER** use cream with only one warm accent. Coral-on-cream alone is the tell. The teal and the brown have to be present, even if one of them is quiet (a glasses-teal link, a brown secondary line, a brown-tint card).
9. **NEVER** use pure `#FFFFFF` or pure `#000000`. Paper is `#FFF6E8`. Ink is `#1C1400`.
10. **NEVER** use Phantom's signature colors, including `#AB9FF2`, `#E2DFFE`, `#3C315B`, `#2C2250`, `#383763`, `#F5F2FF`, `#FFFDF8`, `#F1FF52`, or Phantom's market green/red `#45E863` / `#FF0037`.
11. **NEVER** use the 2026 Claude-look residual `#F4F1EA` (cream) or `#D97757` (terracotta), near-black plus acid green, or vermillion.
12. **NEVER** use purple, indigo, or violet as a brand, gradient, glow, or accent (no indigo-500, violet-500, purple-to-blue, purple-to-pink, blue-to-cyan page or button signatures, no gradient fills on headlines or metrics).
13. **NEVER** use red and green as alarm or market colors. No traffic-light PnL, no casino up-green / down-red. If a direction must be colored: teal means up or positive, hair brown (`#382D17`) means down or negative. Prefer words and direction over color alone.
14. **NEVER** use mouth orange (`#D6581C`) for alerts, charts, buttons, or body text. It is a character color.
15. **NEVER** use coral as a loss, error, or alert color. Coral is the loud brand hue, not a warning.
16. **NEVER** use gray as body or secondary text, and never gray text on a gray or colored field. Secondary text is hair brown. If you need a quieter field, use a tint from the palette, not `#6B7280` / `#9CA3AF`.
17. **NEVER** use unsourced glow blobs, radial spotlight haze, full-page colored bloom, neon, flashing, or glowing box-shadows. Light needs a visible source (a horizon, a lit edge, a real object).
18. **NEVER** fall back to untouched Tailwind defaults (`slate-900`, `indigo-500`, `emerald-400`, `from-purple-500 to-blue-500`) or a stock shadcn theme.
19. **MUST** color body text with a pairing marked `allowed` in §3. Large-only pairings may be used at ≥32px regular (or ≥24px at weight 600+). Forbidden pairings are forbidden. All body text meets WCAG 2.2 AA (4.5:1).
20. **MUST** give story cards their own pastel field from the token tints (coral-tint, teal-tint, brown-tint, lens, lens-deep, paper-sunken), with text only in ink, hair, or paper as the pairing table allows. This is Phantom's “many backgrounds, two text families” discipline.

### Type

21. **MUST** set display and body in Bricolage Grotesque, OFL, variable, width 100. Headlines use optical size 96, weight 400, tracking about `-0.025em`, tight leading. Body uses optical size 14, weight 400, tracking 0. See §3 for the scale in px.
22. **MUST** set data (tickers, scores, timestamps) in Azeret Mono, 400 or 500, caption or micro size. **NEVER** use mono for headlines or body.
23. **NEVER** use these as a primary or display face: Inter, Roboto, Arial, Open Sans, Lato, system-ui, Montserrat, Poppins, Manrope, Plus Jakarta Sans, DM Sans, Sora, Outfit, Urbanist, General Sans, Satoshi, Space Grotesk, Geist, Geist Mono, Instrument Serif, Instrument Sans, JetBrains Mono, Fira Code, IBM Plex Mono, Phantom, F37 Zagma, Fredoka, Baloo 2, Nunito, Comic Neue.
24. **MUST** write all UI copy and headlines in sentence case. **NEVER** Title Case every heading or label by reflex. **NEVER** set long passages in all caps. **NEVER** use a tracked-out ALL-CAPS eyebrow, kicker, or `✨ Introducing…` pill that restates the headline.
25. **NEVER** accent a single word in a headline (one word italic, bold, or a different color).
26. **NEVER** go below 13px. Body is 18–20px on desktop. Measure is 45–80 characters, left aligned, not centered body copy.
27. **NEVER** use gradient text, or a typographic label (`WORD — fragment`, `A · B · C`, a trailing `→` on every link) as chrome.

### Layout and product shape

28. **MUST** tell the story as sticky stacked cards, one idea per card: a single H2, a short block of copy, one big visual. Cards pin near `--avi-layout-sticky-top` (104px) and are covered by the next card. Radius on these story cards is 32px (token `xl`) and only on these cards.
29. **MUST** place Avi large in the hero, then at the story beats, as a guide, not as wallpaper and not on every module.
30. **MUST** map the default beats as: Hero, then Collect, Analyze, Trade, Watch, then a quiet closer. If the flow changes later, remap moods and card fields to the new beats. Do not invent a new layout system.
31. **NEVER** ship the template waterfall as the structure: centered hero with two CTAs, logo wall, three identical feature cards, testimonials, stats triptych, pricing, FAQ, footer CTA. A bento grid does not count as escaping this. `01 / 02 / 03` only if the content is truly a sequence (the four beats may be numbered because they are a sequence).
32. **NEVER** use a generic hero of “big headline, vague subtitle, gradient orb, three feature cards.” **NEVER** use identical icon-tile cards with a rounded-square icon, a title, and two grey lines (Fast / Secure / Simple).
33. **NEVER** invent trust: no “Trusted by,” no placeholder logo wall, no fake testimonials, no invented metrics, no stock avatars.
34. **NEVER** use one border-radius or one shadow on everything. Vary radius by role (§3). **NEVER** put 24px+ rounding on buttons, inputs, and every card just because the story cards are 32px. **NEVER** pair a hairline border and a wide diffuse shadow on the same element.
35. **NEVER** use decorative glassmorphism on every surface, a decorative background grid, repeating-gradient stripes, a side-tab color stripe on ordinary cards, or cards nested in cards.
36. **NEVER** center everything. The hero may be composed with Avi as the focus; body copy stays left aligned.

### Motion

37. **MUST** use named motion presets only (§4). Springs belong on Avi the character. UI uses `ease-ui` (cubic-bezier(0.22, 1, 0.36, 1) at 400ms) or the short/expo/hero variants. Scroll parallax uses `spring-scroll-glue` (600 / 75 / 0.5).
38. **NEVER** put bounce, overshoot, or elastic easing on generic UI chrome (menus, cards, buttons, nav). `cubic-bezier(0.34, 1.56, 0.64, 1)` is not a UI ease here.
39. **NEVER** animate everything. **NEVER** use the same fade-and-slide-up or `transition-all duration-300` on every section. **NEVER** use image-scale-on-hover (`scale-105`) as the only hover. One orchestrated page-load moment (`ease-hero` on the hero) is enough.
40. **MUST** animate transform and opacity, not width, height, top, left, or box-shadow. Exits exist where entrances do. Popovers originate from their trigger, not from `scale(0)` in the center.
41. **NEVER** use decorative pulse on a status that is not changing, a fake blinking caret on static copy, an auto-scrolling marquee, or a chart that screams and updates every second. Live data may update; it must not flicker or flash.
42. **MUST** honor `prefers-reduced-motion: reduce` as specified in §4. **NEVER** leave content at `opacity: 0` waiting on a handler that might not run.
43. **MUST** bake expensive visuals into short looping videos or stills (about 2–8s). **NEVER** rebuild cinematic 3D scenes as live WebGL just to look fancy. Mascot moods and simple UI motion stay live.

### Illustration, icons, and the character

44. **MUST** draw Avi, icons, stickers, and illustrated props with thick dark outlines in `ink-soft` / `ink`, rounded joins and caps, flat fills, no airbrush, no glossy outline-free 3D. Match the PFP: cartoony but grounded.
45. **MUST** keep Avi on-model from `frontend/public/avi-pfp.png` and §5. Do not redesign his glasses, hoodie color, hair color, or outline weight.
46. **MUST** use only the named mood states: idle, thinking, reading, wink, win, oops. Trigger them from story beats and real events, not at random.
47. **NEVER** use Corporate Memphis, kiddie cartooning, generic 3D clay or blob characters, obvious AI art (waxy skin, garbled text, broken hands, warm yellow Midjourney cast), stock icon packs used unmodified, or NFT-style apes and avatars.
48. **NEVER** use robot, brain, sparkle, wand, or CPU icons, or emoji as icons, bullets, or section marks (no ✨ 🚀 ⚡ 🎯). No “sparkle tax.”
49. **NEVER** use Lucide, Heroicons, or shadcn icons identically and unmodified for unrelated ideas (Sparkles = AI, Zap = fast, Shield = secure). Draw a small outlined set in this language, or use no icon.
50. **NEVER** use stock people pointing at laptops, Unsplash filler, floating orbs, glossy isometrics, or generated abstract art behind the hero “for atmosphere.”
51. **NEVER** decorate the UI with “Powered by Granite,” “AI-powered,” or a model badge. Granite 4.2 may be named, calmly, in the Analyze beat or the closer, as the engine of the work, not as marketing chrome.
52. **NEVER** replace Avi with a generic ghost, a sparkle bot, or a hand-coded SVG that only approximates a mascot. If the art is of Avi, it has to look like Avi.

### Copy and craft

53. **MUST** write in the voice in §7: calm, plain, specific, sentence case. Default: first person from Avi the agent, with Avinash named as the person who built it in the closer. (This default is an open question in §9; until Avi changes it, use it.)
54. **NEVER** use the banned words and cadences in §7. **NEVER** invent lorem, John Doe, or fake dashboards. Use specific, honest content, or an honest placeholder.
55. **MUST** design hover, focus-visible, active, disabled, loading, empty, and error, not only the happy path. One primary action per view, ranked by importance, not by semantic color. Focus is a 3px teal outline with a 3px offset. Touch targets are at least 44px. No hover-only actions. No horizontal overflow at 320px.
56. **MUST** keep one memorable signature move and let everything else stay quiet. The signature is Avi plus sticker-outlined headlines in the PFP language. Before shipping, remove one accessory.
57. **NEVER** ship noise pretending to be signal: motion, numbers, or tables that do not change what the visitor understands. Walls of numbers, tiny cramped text, and screens with no obvious first thing to look at are forbidden.
58. **NEVER** use casino energy, degen jargon, or shady meme culture, even though the subject is meme coins. Avi is the calm adult in a chaotic room.
59. **NEVER** make the whole site a dark neon “crypto” experience. Paper is light. A calm, ink-dark inset is allowed only as a contained Trade-beat frame, like a window into a terminal, not as a site theme.
60. **NEVER** use a fake typing chat bubble, a floating chatbot widget, or a fake macOS traffic-light terminal as the hero.

---

## 3. Tokens

Use the custom properties in `tokens.css`. The same values, with roles, pairings, and motion, are in `tokens.json`. Prefix: `--avi-`.

### 3.1 Color

PFP colors were sampled from Avi's character (see the source note in `tokens.json`). Derived colors are linear mixes of those samples, never new hues.

**The cream-and-terracotta conflict, resolved:** cream plus a single terracotta or generic warm accent is a known 2026 AI-slop default (`#F4F1EA` + `#D97757`). We do not use those hexes. The page is a warmer ivory mixed from the glasses lens, `#FFF6E8`, and the composition always includes the PFP trio (coral, teal, warm brown) with thick ink outlines. A single coral-on-cream screen is a fail.

| Token | Hex | RGB | Role | Source | Notes |
|---|---|---|---|---|---|
| `paper` | `#FFF6E8` | `255, 246, 232` | page-background | derived | Page background. Designed ivory in the glasses-lens hue, lightened toward white. Warm enough to read as Avi, calm enough for a long look. Not Phantom #FFFDF8, not Claude slop #F4F1EA, not #FFFFFF. |
| `paper-raised` | `#FFFBF3` | `255, 251, 243` | raised-surface | derived | Raised surfaces, nav pill, floating data cards sitting on paper. |
| `paper-sunken` | `#FFF0D8` | `255, 240, 216` | sunken-surface | derived | Inset wells and recessed chips on paper. |
| `lens` | `#F1DAAE` | `241, 218, 174` | illustration-fill + section-card | sampled | Glasses lens fill. Also a section-card and sticker field. Do not use as the page background; it is too dense. |
| `lens-deep` | `#F7E7CB` | `247, 231, 203` | section-card | derived | A deeper butter field, closer to the real lens, still a card not a page. Mix: paper + lens at 0.55 linear. |
| `ink` | `#1C1400` | `28, 20, 0` | text + pupils + deepest-stroke | sampled | Default body and headline text, pupils, deepest lines. Never #000000. |
| `ink-soft` | `#321600` | `50, 22, 0` | character-outline | sampled | Character outline stroke. Prefer ink for small text; ink-soft is the illustration stroke. |
| `hair` | `#382D17` | `56, 45, 23` | hair-fill + secondary-text + semantic-down | sampled | Hair fill. Also secondary text on paper (chromatic brown, never gray). Also the down/negative semantic if a color is required. |
| `skin` | `#AB6626` | `171, 102, 38` | skin-fill + tertiary-brown | sampled | Skin fill. One flat tone; the PFP has no second skin shade. Tertiary brand brown. On paper, large type only. |
| `teal` | `#556D59` | `85, 109, 89` | secondary-brand + links + semantic-up + focus | sampled | Glasses frame. The secondary brand hue. Links, Collect beat, up/positive semantic, focus rings. |
| `teal-tint` | `#E7E1D3` | `231, 225, 211` | section-card | derived | Pastel teal card field. Mix: paper + teal at 0.22 linear. |
| `teal-hover` | `#4F6552` | `79, 101, 82` | teal-pressed | derived | Pressed/hover solid teal. Mix: teal + ink at 0.15 linear. Use paper text, not ink text. |
| `coral` | `#F05454` | `240, 84, 84` | loud-brand + hoodie-fill | sampled | Hoodie fill. The one loud brand hue. Primary fills, Trade beat, sticker fields. Never a loss, error, or alert color. |
| `coral-shadow` | `#EA5653` | `234, 86, 83` | hoodie-inner-shade | sampled | The only second coral. Light cel-shading on the hoodie. Not a second brand accent. |
| `coral-hover` | `#E75151` | `231, 81, 81` | coral-pressed | derived | Pressed/hover solid coral. Mix: coral + ink at 0.08 linear. Use ink text, not paper text. |
| `coral-tint` | `#FCDFD3` | `252, 223, 211` | section-card | derived | Pastel coral card field. Mix: paper + coral at 0.22 linear. |
| `brown-tint` | `#F0E0D0` | `240, 224, 208` | section-card | derived | Pastel warm-brown card field. Completes the coral + teal + brown trio so cream never sits with a single warm accent. Mix: paper + skin at 0.22 linear. |
| `hair-tint` | `#EBE2D5` | `235, 226, 213` | quiet-field | derived | Quiet warm field. Use sparingly; chroma must stay visible so it does not read as slop gray. Mix: paper + hair at 0.18 linear. |
| `mouth` | `#D6581C` | `214, 88, 28` | character-only | sampled | Mouth interior and tongue. Character art only, or rare punctuation in Avi's face. Never alerts, never charts, never buttons, never body text. |

Semantic map (when a color meaning is required):

| Meaning | Token | Do not use |
|---|---|---|
| Text, default | `ink` | gray, `#000` |
| Text, secondary | `hair` | gray |
| Link, focus, up / positive | `teal` | green, lime, neon |
| Loud fill, primary control, Trade | `coral` | as an error or loss color |
| Down / negative | `hair` (or `paper` on `hair`) | red, coral, mouth |
| Live / watch | `teal` or `ink`, quietly | pulsing red |
| Character mouth only | `mouth` | any UI role |

Button label rule:

- Coral fill (primary): `ink` text. Paper on coral is large-only. Paper on `coral-hover` is weak; stay on ink.
- Teal fill (secondary): `paper` text. Ink on solid teal is large-only.
- Quiet / ghost: ink text on paper, with an ink-soft outline, no fill glow.

### 3.2 Allowed pairings (WCAG 2.2, computed)

Large text, for this system, means ≥32px at weight 400, or ≥24px at weight 600+. Headlines are weight 400, so treat large as ≥32px. Ratios are stored in `tokens.json` and should be recomputed if a hex is amended.

**Allowed at any size**

| Foreground | Background | Contrast | Use? | Limit |
|---|---|---:|---|---|
| `ink` `#1C1400` | `paper` `#FFF6E8` | 17.05:1 | yes | any size (WCAG AAA) |
| `ink` `#1C1400` | `paper-raised` `#FFFBF3` | 17.70:1 | yes | any size (WCAG AAA) |
| `ink` `#1C1400` | `paper-sunken` `#FFF0D8` | 16.28:1 | yes | any size (WCAG AAA) |
| `ink` `#1C1400` | `lens` `#F1DAAE` | 13.38:1 | yes | any size (WCAG AAA) |
| `ink` `#1C1400` | `lens-deep` `#F7E7CB` | 15.01:1 | yes | any size (WCAG AAA) |
| `ink` `#1C1400` | `coral-tint` `#FCDFD3` | 14.47:1 | yes | any size (WCAG AAA) |
| `ink` `#1C1400` | `teal-tint` `#E7E1D3` | 14.01:1 | yes | any size (WCAG AAA) |
| `ink` `#1C1400` | `brown-tint` `#F0E0D0` | 14.16:1 | yes | any size (WCAG AAA) |
| `ink` `#1C1400` | `hair-tint` `#EBE2D5` | 14.24:1 | yes | any size (WCAG AAA) |
| `ink` `#1C1400` | `coral` `#F05454` | 5.31:1 | yes | any size (WCAG AA, not AAA) |
| `ink` `#1C1400` | `coral-shadow` `#EA5653` | 5.18:1 | yes | any size (WCAG AA, not AAA) |
| `ink` `#1C1400` | `coral-hover` `#E75151` | 4.95:1 | yes | any size (WCAG AA, not AAA) |
| `hair` `#382D17` | `paper` `#FFF6E8` | 12.60:1 | yes | any size (WCAG AAA) |
| `hair` `#382D17` | `paper-raised` `#FFFBF3` | 13.08:1 | yes | any size (WCAG AAA) |
| `hair` `#382D17` | `paper-sunken` `#FFF0D8` | 12.02:1 | yes | any size (WCAG AAA) |
| `hair` `#382D17` | `lens` `#F1DAAE` | 9.89:1 | yes | any size (WCAG AAA) |
| `hair` `#382D17` | `coral-tint` `#FCDFD3` | 10.69:1 | yes | any size (WCAG AAA) |
| `hair` `#382D17` | `teal-tint` `#E7E1D3` | 10.35:1 | yes | any size (WCAG AAA) |
| `hair` `#382D17` | `brown-tint` `#F0E0D0` | 10.46:1 | yes | any size (WCAG AAA) |
| `teal` `#556D59` | `paper` `#FFF6E8` | 5.27:1 | yes | any size (WCAG AA, not AAA) |
| `teal` `#556D59` | `paper-raised` `#FFFBF3` | 5.47:1 | yes | any size (WCAG AA, not AAA) |
| `paper` `#FFF6E8` | `ink` `#1C1400` | 17.05:1 | yes | any size (WCAG AAA) |
| `paper` `#FFF6E8` | `ink-soft` `#321600` | 15.67:1 | yes | any size (WCAG AAA) |
| `paper` `#FFF6E8` | `hair` `#382D17` | 12.60:1 | yes | any size (WCAG AAA) |
| `paper` `#FFF6E8` | `teal` `#556D59` | 5.27:1 | yes | any size (WCAG AA, not AAA) |
| `paper` `#FFF6E8` | `teal-hover` `#4F6552` | 5.91:1 | yes | any size (WCAG AA, not AAA) |
| `lens` `#F1DAAE` | `ink` `#1C1400` | 13.38:1 | yes | any size (WCAG AAA) |
| `lens` `#F1DAAE` | `hair` `#382D17` | 9.89:1 | yes | any size (WCAG AAA) |
| `coral` `#F05454` | `ink` `#1C1400` | 5.31:1 | yes | any size (WCAG AA, not AAA) |

**Large type only**

| Foreground | Background | Contrast | Use? | Limit |
|---|---|---:|---|---|
| `ink` `#1C1400` | `teal` `#556D59` | 3.23:1 | large only | large type only (≥32px regular, or ≥24px at weight 600+) |
| `ink` `#1C1400` | `skin` `#AB6626` | 4.05:1 | large only | large type only (≥32px regular, or ≥24px at weight 600+) |
| `teal` `#556D59` | `lens` `#F1DAAE` | 4.14:1 | large only | large type only (≥32px regular, or ≥24px at weight 600+) |
| `teal` `#556D59` | `coral-tint` `#FCDFD3` | 4.47:1 | large only | large type only (≥32px regular, or ≥24px at weight 600+) |
| `coral` `#F05454` | `paper` `#FFF6E8` | 3.21:1 | large only | large type only (≥32px regular, or ≥24px at weight 600+) |
| `skin` `#AB6626` | `paper` `#FFF6E8` | 4.21:1 | large only | large type only (≥32px regular, or ≥24px at weight 600+) |
| `paper` `#FFF6E8` | `coral` `#F05454` | 3.21:1 | large only | large type only (≥32px regular, or ≥24px at weight 600+) |
| `paper` `#FFF6E8` | `coral-shadow` `#EA5653` | 3.29:1 | large only | large type only (≥32px regular, or ≥24px at weight 600+) |
| `paper` `#FFF6E8` | `coral-hover` `#E75151` | 3.44:1 | large only | large type only (≥32px regular, or ≥24px at weight 600+) |
| `paper` `#FFF6E8` | `skin` `#AB6626` | 4.21:1 | large only | large type only (≥32px regular, or ≥24px at weight 600+) |
| `lens` `#F1DAAE` | `teal` `#556D59` | 4.14:1 | large only | large type only (≥32px regular, or ≥24px at weight 600+) |
| `teal` `#556D59` | `ink` `#1C1400` | 3.23:1 | large only | large type only (≥32px regular, or ≥24px at weight 600+) |

**Never (or never as UI text)**

| Foreground | Background | Contrast | Use? | Limit |
|---|---|---:|---|---|
| `ink` `#1C1400` | `teal-hover` `#4F6552` | 2.88:1 | never | below 3:1 — do not use |
| `ink` `#1C1400` | `hair` `#382D17` | 1.35:1 | never | below 3:1 — do not use |
| `mouth` `#D6581C` | `paper` `#FFF6E8` | 3.72:1 | never (UI) | character art only — not UI text |
| `paper` `#FFF6E8` | `mouth` `#D6581C` | 3.72:1 | never (UI) | character art only — not UI text |
| `teal` `#556D59` | `coral` `#F05454` | 1.64:1 | never | below 3:1 — do not use |
| `coral` `#F05454` | `teal` `#556D59` | 1.64:1 | never | below 3:1 — do not use |

Also forbidden: `teal` on `coral` and `coral` on `teal` (1.64:1). Do not stack the two solids as text-on-fill.

### 3.3 Type

**Display and body: Bricolage Grotesque** (Mathieu Triay, SIL OFL 1.1, [Google Fonts](https://fonts.google.com/specimen/Bricolage+Grotesque), [repo](https://github.com/ateliertriay/bricolage)). Variable axes: weight 200–800, width 75–100, optical size 12–96.

Why this face: Phantom's custom font is a modification of F37 Zagma, built around ink traps, used at regular weight in huge tight headlines. We will not ship that font or its files. Bricolage Grotesque is a free grotesque whose ink traps are a deliberate feature. At optical size 96 the traps show on display type; at optical size 14 the face calms down for reading, so one family can do both jobs, which is how Phantom's single face works. Width stays at 100. Condensed Bricolage leans toward Grotesque No. 9 and feels anxious, which fights the north star. Headlines stay at weight 400, never bold. The face is not on the 2026 slop lists in §2 rule 23. (Some 2026 pairing guides now recommend it as an Inter alternative. That is acceptable: it was chosen for the ink-trap echo and the single-family optical-size plan, not as a default.)

**Data: Azeret Mono** (OFL, [Google Fonts](https://fonts.google.com/specimen/Azeret+Mono)), weights 400 and 500, only for tickers, sentiment scores, and timestamps. Never headlines, never body. Not JetBrains Mono, Geist Mono, Fira Code, or IBM Plex Mono.

Self-host the OFL files in production. The Google Fonts `@import` in `tokens.css` is a development convenience.

**Scale, in px**

Desktop, ≥1280px:

| Token | Size | Line-height | Tracking | Weight | opsz |
|---|---:|---:|---|---:|---:|
| display-xl | 150 | 0.9 | -0.025em | 400 | 96 |
| display-l | 96 | 1.1 | -0.025em | 400 | 96 |
| display-m | 64 | 1.0 | -0.025em | 400 | 96 |
| title | 40 | 1.2 | -0.02em | 400 | 72 |
| title-sm | 32 | 1.2 | -0.015em | 400 | 48 |
| lead | 24 | 1.35 | 0 | 400 | 24 |
| body | 20 | 1.45 | 0 | 400 | 14 |
| body-sm | 18 | 1.45 | 0 | 400 | 14 |
| caption | 15 | 1.45 | 0 | 400 | 14 |
| micro | 13 | 1.4 | 0.01em | 400 | 12 |

At ≤1279px, display-xl becomes 110, display-l 72, display-m 48, title 32, body 18. At ≤767px, display-xl becomes 48, display-l 36, display-m 32, title 28, body 17. The full tables are in `tokens.json` and the media queries are in `tokens.css`.

Sticker headlines (the closest typographic cousin of the PFP outlines, taken from Phantom Cash's method, not their lettering): a display-size line in weight 400, with a paper or lens outline of `0.08em`, sitting on coral, teal, ink, or a tinted card. Do not outline every headline. Use this as punctuation, usually once in the hero and once or twice in the stack.

### 3.4 Radii

| Token | px | Use |
|---|---:|---|
| `--avi-radius-xs` | 8 | Inputs, small chips, tight icon tiles |
| `--avi-radius-sm` | 12 | Non-pill buttons, small frames |
| `--avi-radius-md` | 16 | Inner cards and floating data cards. Default card radius |
| `--avi-radius-lg` | 24 | Rare, mid-size modules only |
| `--avi-radius-xl` | 32 | Sticky story-stack cards only |
| `--avi-radius-pill` | 9999 | True pills only, at most one or two on a screen |

32px on the story cards is a directed Phantom-structure choice. 24px+ rounding on every element is a slop tell. Do not collapse those two facts into “everything is 32.”

### 3.5 Spacing

Base unit 8px. Scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 168. Named tokens: `--avi-space-2xs` through `--avi-space-5xl`, plus `--avi-space-storyPadTop: 168px`. Layout: sticky top 104px, content max 1120px, desktop gutter 48px, mobile gutter 20px, touch minimum 44px.

Do not use the same padding on every card. Story cards can take the large top pad; inner data cards stay tighter.

### 3.6 Outline stroke widths

Reference artboard: 400×400, the PFP frame. Measured from the character:

| Role | px at 400 | Scale |
|---|---:|---|
| Body / hoodie / face outline | 4 | artboard × 0.01 |
| Hair outline, fine details, glasses ink rings | 3 | artboard × 0.0075 |
| Glasses teal rim fill | 6 | artboard × 0.015 |
| Icon at 24px | 2 | fixed |
| Icon at 32px | 2.5 | fixed |
| Sticker headline outline | 0.08em | of the type size |

Stroke color is `ink-soft` (`#321600`), with `ink` (`#1C1400`) for pupils and the deepest cuts. Joins and caps are round. Every illustrated shape gets a closed outline. Do not switch to hairline UI icons.

### 3.7 Shadows

- `--avi-shadow-float`: `0 -3px 40px rgba(28, 20, 0, 0.08), 0 2px 10px rgba(28, 20, 0, 0.07)`
- `--avi-shadow-press`: `0 1px 4px rgba(28, 20, 0, 0.10)`
- Default: none

Shadows are ink-tinted, never black, never a coral or teal glow, never `rgba(0,0,0,0.1)` as a default. Most elements have no shadow. Float is for one layer of raised data cards or the nav, not for every card. Do not pair a hairline border with a wide shadow on the same element.

Focus is not a shadow. Focus is `outline: 3px solid var(--avi-color-teal); outline-offset: 3px`.

---

## 4. Motion

Named presets only. Values come from Phantom's shipped springs and easings, then retargeted: the bouncy ones are allowed only on Avi.

| Preset | Values | Allowed on | Use |
|---|---|---|---|
| `spring-character` | stiffness 160, damping 15, mass 0.7 | Avi only | Entrance, mood change, squash and stretch |
| `spring-character-soft` | stiffness 100, damping 15 | Avi only | Follow-up after an entrance |
| `spring-character-float` | stiffness 80, damping 18, mass 0.3 | Avi only | Idle breathing, floaty settle |
| `spring-character-pop` | stiffness 300, damping 20; scale 0.4 → 1; delay 0.2s | Avi only | Wink or win, once, not a loop |
| `spring-scroll-glue` | stiffness 600, damping 75, mass 0.5 | Scroll-linked section visuals | Parallax that feels glued, no wobble |
| `spring-line` | stiffness 50, damping 10 | A rare line or underline | Slow draw, once per page at most |
| `ease-ui` | `cubic-bezier(0.22, 1, 0.36, 1)`, 400ms | Default UI | House ease. Transform and opacity only |
| `ease-ui-short` | `cubic-bezier(0.25, 1, 0.5, 1)`, 150ms (100–200ms) | Hover, press, focus | Quick feedback |
| `ease-ui-expo` | `cubic-bezier(0.16, 1, 0.3, 1)`, 200–800ms | Larger UI reveals | Still not bouncy |
| `ease-hero` | `cubic-bezier(0.65, 0, 0.35, 1)`, 1400ms, delay 300ms | The single hero scale-in | One page-load moment, not every section |

CSS custom properties for these values live in `tokens.css`. Springs in JS (Motion / Framer Motion or similar) must use the stiffness, damping, and mass above, not a library default.

**Reduced motion** (`(prefers-reduced-motion: reduce)`):

- Replace springs with a 200–300ms opacity fade using `ease-ui`. No bounce, no translation required to reveal content.
- Never leave content at opacity 0 waiting on a motion handler.
- Avi moods become still frames, with an optional 200ms fade, never a bounce.
- Pre-rendered loops show a still poster and do not autoplay.
- Keep focus visible without relying on motion.
- The CSS file shortens durations; JS springs must be swapped in code as well.

---

## 5. Illustration and iconography

Reference: `frontend/public/avi-pfp.png`. Avi is a person-shaped character, not a logo mark and not a generic mascot kit.

### On-model proportions and construction

- Crop: head and shoulders, slightly large head, grounded features. Friendly, not chibi, not realistic portrait.
- Skin: flat `#AB6626`. No second skin tone, no blush gradient, no waxy highlight. The source has no cel-shaded second fill on the face; the neck is the same color as the cheek.
- Hair: short, dark `#382D17`, a few pointed tufts, thick outline, sits on top of the glasses. No shine blobs.
- Glasses: oversized round frames, almost face-width. Teal rim `#556D59` with ink rings inside and out. Cream lenses `#F1DAAE`. Simple circular pupils in `ink`, no iris, no reflection sparkle.
- Mouth (idle): open rounded smile, tongue / interior `#D6581C`, dark cavity in hair or ink, no teeth in the default idle. Do not add a toothy grid.
- Facial hair: a quiet chin suggestion may use hair color at low coverage. Do not invent a full beard or a trendy mustache.
- Hoodie: coral `#F05454`, inner hood `#EA5653` as the only second coral, rounded collar, no logo, no wordmark, no invented drawstrings with brand tips.
- Outline: consistent heavy ink (`ink-soft`, 4px at 400; hair 3px), round joins, every shape closed.
- Fills are flat. No glossy 3D, no plastic skin, no drop-shadow under the character as a default (a light contact shadow is allowed if it uses `--avi-shadow-press` and stays quiet).
- Default view: 3/4-front, looking at the visitor.

### Mood states

| State | What it looks like | When it plays |
|---|---|---|
| `idle` | Default smile, eyes on the visitor, a small breath with `spring-character-float` | Hero rest, Watch rest, any pause |
| `reading` | Eyes and head turn toward a post or a data card, mouth a little quieter | Collect |
| `thinking` | Gaze shifts or lifts, mouth closes a little, still, no sparkle | Analyze |
| `wink` | One eye closes, brief, `spring-character-pop` once | Punctuation, acknowledgement, never a loop |
| `win` | Bigger smile, a single small bounce, no confetti, no fireworks, no dollar signs | Trade, a successful action |
| `oops` | Sheepish, not scared, not sweating, no red X, no alarm colors | Trade miss, an error, a dead end |

Do not add hearts, sparkle orbits, laser eyes, crowns, robot parts, or alternate hoodies. Do not ship a “successBounce” fireworks variant. Two color variants of the same mood are unnecessary; Avi has one wardrobe.

### Icons and props

- Icons are drawn in this outline language: ink stroke, optional flat coral / teal / brown / lens fills, round caps, no default Lucide set.
- Floating “glass” or paper data cards may sit in a scene (a sentiment chip, a ticker, an “X post → signal” card) so the work feels real. Their radius is `md` (16px). They use token colors and mono for the numbers. They do not scream or tick every frame.
- Stickers and outlined type are punctuation, not wallpaper.
- Pre-rendered loops, if used, are illustrated in this same outlined world, not glossy unoutlined CG, and not raw image-model output.

### Illustration do / don't

Do: thick ink outlines, flat PFP fills, Avi on-model, moods with a job, quiet data cards in the scene, sticker headlines once in a while, hand-directed frames.

Don't: Corporate Memphis, kiddie proportions beyond the PFP, clay or blob 3D, Midjourney-looking art, stock packs, NFT avatars, ghosts, sparkle bots, emoji icons, photoreal remixes of Avi's face, changing his colors, outlining nothing, outlining everything including the UI chrome.

---

## 6. Layout and story structure

The page is a short, vertical story, not a marketing funnel.

**Nav.** A quiet bar on paper or paper-raised: the WithAvi wordmark, optional in-page anchors for the beats, no Download pill, no QR, no account menu.

**Hero.** Avi is large, in `idle` (a wink is allowed once). One sentence that says what this is. Optional sticker-outlined display line. No product CTA. A single in-page control, for example “Watch how it works,” may scroll to Collect. The hero is the one `ease-hero` moment.

**Story stack.** Each beat is a full-width rounded card (`--avi-radius-xl`), sticky at 104px, with a large top pad, its own pastel field, one H2, a short copy block, and one big visual. Avi appears in the matching mood. Suggested field colors (may swap as long as the trio stays in play across the stack):

| Order | Section | Beat | Avi mood | Suggested field | What it shows |
|---:|---|---|---|---|---|
| 0 | Hero | — | idle (optional wink) | paper, with coral / teal / brown in the character and one accent | What this is |
| 1 | Collect | 1 | reading | teal-tint or lens | Avi reads X and the market. Qualitative posts become something the system can hold. |
| 2 | Analyze | 2 | thinking | brown-tint or paper-sunken | Granite 4.2 turns posts into numbers, ranks them, archives them. |
| 3 | Trade | 3 | win or oops, then idle | coral-tint; optional calm ink inset as a terminal window | Avi acts on Phantom. The inset may be dark and quiet, not neon. |
| 4 | Watch | 4 | idle | lens or lens-deep | The system runs live, around the clock. Monitoring, not a screaming chart. |
| 5 | Closer | — | a small idle Avi, or none | paper | Who built it, maybe a link to Avi's X, no funnel. |

The four beats are a real sequence, so they may be numbered 1–4. They must not be styled as three identical icon tiles.

If the pipeline flow changes later, keep this skeleton and remap. Do not add Pricing, Testimonials, or a second CTA band to fill space.

Floating data cards inside a beat should look like real output (a ranked signal, a post snippet, a timestamp in Azeret Mono) and stay secondary to the sentence and to Avi.

Breakpoints: 1280 / 1024 / 768 (CSS at 1279 and 767). On mobile, the stack still works; type steps down as in §3; Avi may shrink but should remain a clear character, not a tiny corner sticker.

---

## 7. Copy voice

**Voice, decided 2026-11-29.** Avi the agent speaks in first person across the site. Calm, plain, confident. No buzzwords. Avinash is named as the person who built him, usually in the closer.

The working hero line, until it is replaced here on purpose:

> I read X so you don't have to.

The longer form still holds:

> I read the posts. I turn them into numbers. I act on Phantom.

Not like this:

> Unlock next-generation, AI-powered meme-coin trading designed to supercharge your edge.

Second person (“you collect with Avi”) was the original naming idea and can appear as a quiet line in the hero or closer. It must not become a product promise that the visitor can start trading. The visitor is watching.

**Mechanics.** Sentence case. One job per sentence. Say it once; do not repeat the same thought in a label, a sublabel, and a hint. Errors do not apologize and are never “Something went wrong.” Empty states are never “No items yet ✨.” A control, if it exists, says what happens: “Watch how it works,” not “Learn more.”

**Voice test.** If the line could sit unchanged on a competitor's site, or sounds like a press release, rewrite it with a named subject, a concrete verb, and a claim you can stand behind.

### Banned words and cadences

Do not use these, unless Avi is quoting someone else and the quote is clearly marked:

unlock, unleash, supercharge, seamless, seamlessly, elevate, empower, revolutionize, revolutionary, transform, effortlessly, leverage, enable, facilitate, delve, robust, world-class, enterprise-grade, next-generation, next-gen, AI-powered, all-in-one platform, “in today's fast-paced digital landscape,” “whether you're a X or a Y,” “take your X to the next level,” “the future of X is here,” “unlock the power of,” “transform your workflow with AI-powered…,” “Build the future of ___,” “Build faster. Ship smarter.”

Also banned:

- Parallel triplets that could sit on any site: “Fast. Secure. Simple.” / “Build faster. Ship smarter. Scale further.”
- “It's not just X, it's Y” / “Not a feature. A platform.”
- Em-dash addiction, or three em dashes in one sentence.
- Lorem ipsum and obviously fake data (John Doe, johndoe@example.com, invented dashboards).
- Generic CTAs: Get Started, Learn More, Submit, Click here, Download, Sign up, Book a demo.
- Degen and casino talk: to the moon, aping in, wagmi, ngmi, probably nothing, 100x, diamond hands, and similar, unless a real X post is being shown as a specimen and is clearly a specimen.
- “Powered by Granite / GPT / Claude” as chrome.

---

## 8. Pre-ship checklist

An agent runs this against every new design, page, component, or motion study. Every item is a yes or a no. A no means do not ship. Items marked *[machine]* can be checked against tokens, CSS, or a string list without taste. Items marked *[taste]* still have a clear pass/fail, but a person (or a careful agent looking at the frame) has to look.

### What it is

- [ ] The page is a showcase. A visitor cannot be invited to sign up, download, or start trading. *[taste]*
- [ ] There is no signup, download, Get started, QR, or app-store CTA. *[machine]* (search copy and hrefs)
- [ ] The four beats (or an Avi-approved remap) are present, in stacked cards, one idea each. *[taste]*

### Color

- [ ] Every hex used is a named token in `tokens.css`, or a transparent/rgba form of a token's RGB. *[machine]*
- [ ] Coral, teal, and warm brown all appear in the composition, plus ink outlines. Not coral-on-cream alone. *[taste]*
- [ ] No `#FFFFFF`, `#000000`, `#F4F1EA`, `#D97757`, `#AB9FF2`, `#E2DFFE`, `#3C315B`, `#FFFDF8`, `#F1FF52`, `#45E863`, `#FF0037`, or purple / indigo / violet accents. *[machine]*
- [ ] No red/green PnL or alarm coloring. Up is teal, down is hair brown, or the meaning is written in words. *[taste + machine]*
- [ ] Mouth orange is not used in the UI. *[machine]*
- [ ] Every text pairing is `allowed` at its size, per §3.2 / `tokens.json`. Body text is ≥4.5:1. *[machine]*
- [ ] Coral buttons use ink labels; teal buttons use paper labels. *[machine]*
- [ ] Secondary text is hair brown, not gray. *[machine]*

### Type and copy

- [ ] The only families in use are Bricolage Grotesque and, for data, Azeret Mono. *[machine]*
- [ ] Headlines are weight 400, sentence case, tightly tracked at large sizes, no single-word accent. *[machine + taste]*
- [ ] No type smaller than 13px. Body measure is about 45–80 characters and left aligned. *[machine]*
- [ ] No banned words or banned CTA strings from §7. *[machine]*
- [ ] Copy is in Avi's first-person voice (until §9 changes), specific, and could not be pasted onto a generic AI startup. *[taste]*
- [ ] Granite is not a “powered by” badge. *[taste]*

### Layout, motion, craft

- [ ] Story cards are radius 32px; other radii follow the role table; one radius is not applied globally. *[machine]*
- [ ] No template waterfall, no three identical feature tiles, no fake testimonials, no logo wall, no invented metrics. *[taste]*
- [ ] Springs are only on Avi. UI uses `ease-ui` or the other named non-bouncy easings. *[machine]*
- [ ] `prefers-reduced-motion` is implemented in CSS and in JS springs. Content never depends on a motion handler to become visible. *[machine]*
- [ ] No fade-up-on-everything, no scale-105 hover, no flashing charts, no marquee, no fake typing bubble. *[taste]*
- [ ] Hover, focus-visible, active, disabled, loading, empty, and error exist where they apply. Focus is the teal 3px ring. Targets are ≥44px. No overflow at 320px. *[taste + machine]*
- [ ] Expensive visuals are loops or stills, not live WebGL theater. *[taste]*

### Character and icons

- [ ] Avi matches the PFP: coral hoodie, teal glasses, cream lenses, warm skin, dark hair, thick ink outlines, flat fills. *[taste]*
- [ ] Avi is big in the hero and present only at the planned beats, in a named mood. *[taste]*
- [ ] Icons and props are outlined in this language, not stock packs, emoji, or sparkle/brain/robot marks. *[taste]*
- [ ] No Corporate Memphis, clay blobs, NFT avatars, or obvious AI art. *[taste]*
- [ ] One signature move (Avi plus occasional sticker headlines). One accessory has been removed. *[taste]*

If any box is no, fix it before calling the work done.

---

## 9. Open questions for Avi

These are not blocked on day-to-day design. The rulebook already has a default for each. Confirm, or amend the file.

1. **Voice. Decided 2026-11-29.** First person from Avi the agent, across the site. Example, and the current hero line: “I read X so you don't have to.” Avinash is named in the closer. Not the builder's first person, and not third person.
2. **Paper warmth.** The page color is `#FFF6E8`, mixed from your glasses lens so it is clearly not Phantom's `#FFFDF8` and not Claude's `#F4F1EA`. On a real monitor, is it too yellow? A quieter fallback, if you want one later, would be `#FFF8EE`.
3. **Typeface.** Bricolage Grotesque for display and body, Azeret Mono for data. Does this feel right once you see it at 150px and at 20px, or do you want a different OFL grotesque?
4. **How live is Watch.** Should the Watch beat show a real, updating pipeline (honestly delayed if needed), or a staged / recorded loop that looks live but is not hooked up yet?
5. **Dark Trade inset.** A calm ink-dark window inside the Trade card is allowed as a contained frame, not a site-wide dark mode. Do you want that window, or should Trade stay on the light coral-tint card?
6. **Wordmark.** Lettering only, or lettering plus a small Avi (glasses, or a crop of the face)? Any locked spelling or casing of “WithAvi”?
7. **Naming Granite.** May Granite 4.2 / 8B be named in the Analyze headline or body, or only in a quiet credits line in the closer?
8. **Win / loss color.** Default: teal up, hair brown down, words first, never red/green, never coral for a loss. Confirm, or name a different pair from the existing tokens.
9. **Beat order.** Collect, Analyze, Trade, Watch is the default. If the pipeline is better told in another order, say so and this section will be remapped.
10. **Photography.** Is the world only illustrated in the PFP language, or may a carefully directed photograph appear (for example you, or a desk) if it is outlined or framed so it does not break the cartoon-but-grounded system?
11. **Hero line.** Working line, locked with the voice decision on 2026-11-29: “I read X so you don't have to.” Replace it by editing this file. Do not invent a new tagline beside it.
12. **Original PFP file.** Colors were sampled from your 400×400 X profile JPEG because the original 975KB PNG was not on disk in this environment. If you drop the original back in, we should re-sample and amend any hex that moves by more than a level or two.

---

## Appendix A. PFP sampling notes

Artwork: cartoon bust of Avi, thick ink outlines, coral hoodie, teal round glasses, cream lenses, warm amber-brown skin, dark brown hair, open orange mouth, flat fills, white source background (the site uses paper, not that white).

Sampling method: median of low-variance interior pixels in each region, anti-aliased edges discarded. Source file used for sampling: Avi's X profile image, downloaded from `https://pbs.twimg.com/profile_images/2123625440036126720/YZyY_5Fw.jpg`. The originally attached PNG (`043a44be2d5e5fa90aee898f99d96def2393fccbaeff171b50cdd515cba6bc13.png`, about 975KB) was missing from the attachments directory when this file was compiled.

Measured cores:

| Region | Hex |
|---|---|
| Skin (cheeks and neck, same fill) | `#AB6626` |
| Hair fill | `#382D17` |
| Glasses teal | `#556D59` |
| Glasses lens | `#F1DAAE` |
| Hoodie | `#F05454` |
| Inner hood | `#EA5653` |
| Mouth interior | `#D6581C` |
| Outline median | `#321600` |
| Pupils / deepest ink | `#1C1400` |

Outline width at 400px: about 4px on the hoodie and face, about 3px on the hair and glasses ink rings, about 6px of teal in the glasses rim.

## Appendix B. What was borrowed from Phantom, and what was not

Borrowed as a system: one loud hue on warm paper and ink; many pastel card fields with only a few text colors; a mascot with a vocabulary of states; springs for the character and quint-out for the UI; sticky stacked cards; huge regular-weight tight sentence-case headlines; sticker outlines as typographic punctuation; expensive pictures as short loops; dark only as a contained tool frame.

Not borrowed: lavender, the ghost, the custom font and its files, the mascot animation files, the download funnel, glossy unoutlined 3D props as the default rendering, lime sparkles as a house mark, and red/green market coloring.
