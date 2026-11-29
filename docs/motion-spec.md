---
title: Avi motion spec
date: 2026-11-28
summary: How to bring the WithAvi PFP to life without slop — an idle breath, randomized blinks, a glance toward the active beat, a one-time hero wave, and per-beat reactions — using Phantom's springs, a Rive-first pipeline, and a first step Avi can finish in under an hour.
---

# Avi motion spec

Compiled Saturday, November 28, 2026, America/Chicago. Companion to `DESIGN_RULES.md` §4–§5, `tokens.css`, and the WithAvi taste palette. Read those before animating.

The north star is calm in a predatory market. Avi comes alive the way a well-drawn character does: small, on-model moves with a job. He does not come alive the way a video model warps a still, or the way a mascot kit bounces on every card.

---

## 1. Tokens (use these, not library defaults)

Values are locked in `DESIGN_RULES.md` §4 and `tokens.css`. They were measured from Phantom's shipped motion, then retargeted: bouncy springs are allowed only on Avi. Sources: the teardown at `docs/research/phantom-teardown.md`, and Gianluca Alla's Phantom motion notes at [a-g-o-f.com/phantom](https://www.a-g-o-f.com/phantom).

| Preset | Values | Use on Avi |
|---|---|---|
| `spring-character` | stiffness 160, damping 15, mass 0.7 | Entrance, mood change, squash and stretch, the hero wave |
| `spring-character-soft` | stiffness 100, damping 15 | Follow-up after an entrance or wave |
| `spring-character-float` | stiffness 80, damping 18, mass 0.3 | Idle breathing only |
| `spring-character-pop` | stiffness 300, damping 20 | A wink or a win, once, never a loop |
| `ease-ui` | `cubic-bezier(0.22, 1, 0.36, 1)`, 400ms | Gaze return, UI around Avi, never Avi's body |
| `ease-ui-short` | `cubic-bezier(0.25, 1, 0.5, 1)`, 150ms | A lid close is even shorter than this (see blinks) |

Named CSS variables live in `tokens.css` (`--avi-spring-character-stiffness`, `--avi-ease-ui`, and the rest). Motion / Framer Motion (or a Rive spring) must use these numbers, not a library default.

Amplitudes below are measured on the **400×400 artboard** defined in the rulebook (`--avi-mascot-artboard`). Scale them linearly with the rendered size. Outline stroke stays constant: 4px character, 3px hair, 6px teal glasses rim, 3px glasses ink, all at 400. Round caps and joins.

---

## 2. Recommended pipeline

**Ship in Rive, with layered vectors traced from the PFP. Prototype in SVG + Framer Motion in the first hour. Do not animate the raster PNG, and do not use Lottie as the live character system.**

### Why Rive is the target

A Rive [state machine](https://rive.app/docs/editor/state-machine/state-machine) can run several timelines at once on separate layers: breath, blink, gaze, and a one-shot mood. That is the same architecture Duolingo describes for its world characters in [Art meets technology: the next step in bringing our characters to life](https://blog.duolingo.com/world-character-visemes/) — idle behavior and expression states running together, exported as one runtime file. Borrow that structure. Do not borrow Duolingo's viseme lip-sync; Avi does not talk with his mouth on this site (he speaks in first-person copy next to the art).

Rive also gives pointer or input-driven gaze (`lookX`, `lookY`) without shipping a video, and the file stays small. Phantom already uses Rive/Lottie for its mascot; we use the *idea* (a mascot with a vocabulary of states), not their files.

### Why not Lottie as the system

Lottie is a timeline. It is fine for a single canned one-shot that never has to combine with something else (a pre-rendered sticker, a rare loop in a story card). It is a poor place to layer a random blink on top of a breath on top of a glance toward a scrolling card. Retargeting a Lottie at runtime (look at *this* beat) is awkward. Keep Lottie off the live Avi character.

### Why SVG + Framer Motion is the first step, not the finish

The rulebook already assumes Motion / Framer Motion for springs. A layered SVG lets Avi (or any agent) prove breath, blink, and a wink this afternoon, with the exact stiffness, damping, and mass above, plus `prefers-reduced-motion`. What SVG/CSS will not do well: lid masking inside the glasses, a clean mesh deform on the hoodie, or a state machine that blends four layers. Graduate the same layer names into Rive once the poses feel right.

### What is never the pipeline

- Do not warp, rub, or "animate" the PNG or a Midjourney/Runway/Luma video of the PFP. Frame-to-frame morph is the slop this spec exists to prevent.
- Do not build a 3D head rig or a photoreal remix of Avi's face.
- Do not copy Phantom's Lottie or Rive mascot files Phantom's proprietary mascot files (not in this repo).

---

## 3. Split the PFP into layers

Source: `frontend/public/avi-pfp.png` (and the construction notes in `DESIGN_RULES.md` §5). Crop is head and shoulders, 3/4-front, looking at the visitor. Fills stay flat. One wardrobe.

Work on a **400×400** artboard, character optically centered, a little headroom for a bounce. Trace in Figma, Illustrator, or Inkscape. Keep outlines as real strokes (not expanded) for as long as possible so weight stays constant when a part scales slightly. Every shape stays closed. Colors are the tokens: skin `#AB6626`, hair `#382D17`, ink / pupils `#1C1400`, outline `#321600` (`ink-soft`), glasses teal `#556D59`, lenses `#F1DAAE`, hoodie `#F05454`, hoodie inner `#EA5653`, mouth `#D6581C`.

**Layer list, back to front:**

1. **Hoodie body** — torso, sleeves. No logo, no invented brand drawstrings.
2. **Hoodie hood / collar** — inner hood on its own layer so a breath can move the chest more than the collar.
3. **Neck** — same skin fill as the face, no second tone.
4. **Far-side ear, far-side hair tuft** — behind the head.
5. **Head / face fill** — one flat skin shape, no blush gradient, no waxy highlight.
6. **Near-side ear, chin suggestion** — quiet, hair color at low coverage if needed.
7. **Hair** — short, pointed tufts, sits *on top of* the glasses. Stroke 3px at 400.
8. **Glasses frame** — oversized rounds, teal 6px rim with 3px ink rings inside and out. The frame is parented to the head, never to the pupils.
9. **Left lens, right lens** — cream `#F1DAAE`. These clip the pupils and lids.
10. **Left pupil, right pupil** — simple ink circles, no iris, no sparkle. Move *inside* the lens clip. Max travel is listed under Glance.
11. **Left lid, right lid** — shapes that close down over the pupil (and can cover the lens). Default open; they do the blink and the wink. The glasses frame does not squash when a lid closes.
12. **Brow / frown ticks** — the small ink marks already in the PFP, above the frames. They shift a little for `thinking` and `oops`.
13. **Nose** — a short ink mark. Almost still.
14. **Mouth group (solo / swap)** — default idle: open rounded smile, tongue `#D6581C`, dark cavity, **no teeth**. Additional mouths as swaps, not morphs: quieter (`reading`), closed-ish (`thinking`), bigger smile (`win`), sheepish (`oops`). Do not add a viseme set.
15. **Wave hand (optional, hero only)** — a simple outlined hand and a short coral sleeve that can enter from the bottom-right, wave, and leave. The PFP has no hands; do not invent a full body. If the hand is not ready, the first-hour hello is a head tilt plus one wink, not a fake arm.

**File formats**

- Working source: layered SVG (or a `.fig` / `.ai` that exports one) with the layer names above.
- Ship target: a `.riv` file with a state machine and a posted **static PNG/SVG poster** of the idle pose (for reduced motion, and for anyone who cannot load Rive).
- Do not ship a single animated GIF or a looping MP4 of Avi as the live mascot. Pre-rendered loops are for expensive *scenes*, not for Avi's face (`DESIGN_RULES.md` rule 43).
- Keep a lossless still of the idle pose next to the `.riv` in the repo.

**State machine (Rive) layers, running at once**

- Layer A, loop: `idle-breath`
- Layer B, one-shot on a timer: `blink` (sometimes `double-blink`)
- Layer C, inputs: `lookX`, `lookY` (and a little head follow)
- Layer D, one-shots, mutually exclusive: `wave`, `wink`, `reading`, `thinking`, `win`, `oops`

Inputs are driven by the page: which story beat is in view, whether this is the first hero paint, and `prefers-reduced-motion`.

---

## 4. The moves

### 4.1 Idle breathing

Always on when a mood is not overriding it (hero rest, Watch rest, any pause). Uses `spring-character-float` only.

**Cadence and amplitude (400 artboard)**

- Cycle: 3.5–4.5 seconds, slight easing, not a perfect sine that never varies.
- Chest / hoodie: 3–5px vertical, or scaleY 1.00 → 1.015. Shoulders follow the chest.
- Head: at most 1–2px vertical, lagging the chest by a few hundred milliseconds. The head does not bob on its own.
- Glasses ride with the head, not with the chest.

**Do**

- Keep breath independent of blinks and of gaze.
- Keep outline weight visually constant.
- Hold still for a beat after a mood one-shot, then let breath resume.

**Don't**

- Don't bob the whole character like a GIF sticker.
- Don't "AI-breathe" by morphing the raster PFP.
- Don't add a drop shadow that pumps with the breath.
- Don't put this spring on cards, buttons, or type.

### 4.2 Blinks

**Cadence and randomness**

- Average interval: **4–6 seconds**, drawn from a range (for example 3.2–7.5s), never a fixed metronome.
- Close 80–120ms, a 30–50ms closed hold, open 80–120ms. This is a lid motion, not `ease-ui`.
- About one in six blinks is a **double blink** (short pause, then a second close).
- Both lids travel together; a 10–20ms offset is allowed. A wink is a different move (one eye, `spring-character-pop`, once).

**Do**

- Close lids over the pupils inside the lens clip. The teal frames stay put.
- Keep pupils where they are; don't hide them by scaling the whole eye or the whole glasses.
- Pause the blink timer during `wink`.

**Don't**

- Don't scaleY the glasses or the whole head to fake a blink.
- Don't loop a wink.
- Don't blink every 2 seconds, or in sync with the breath cycle.
- Don't add shine, lashes, or an iris just to "sell" the close.

### 4.3 Glance / eye-track toward the active content

Avi looks at the visitor by default. When a story beat is in view, or when a data card is the thing being explained, his eyes (and a little of his head) turn toward it. Then he returns.

**Amplitude (400 artboard)**

- Pupils: at most **8–12px** (about 15–20% of the lens radius), clipped by the lens. They never leave the cream.
- Head: at most **3–4 degrees** of yaw, and 4–6px of translate toward the target.
- Glasses and hair follow the head. Pupils do not drag the frames.
- Move there with `spring-character-soft` or a 400ms `ease-ui`. Return the same way. No bounce on the eyes.

**Do**

- Drive gaze from the active beat or the featured card, not from a raw mouse-follow all the time. A faint pointer attraction (10–20% of the max travel) is allowed on the hero if it stays subtle.
- Change gaze when the sticky card changes. Hold, then return to the visitor after a second or two of rest.
- For `reading` (Collect), the glance is the mood: eyes and head toward the post or the signal card, mouth quieter.
- For `thinking` (Analyze), the gaze lifts or sits slightly off-camera, and holds. Stillness is the acting.

**Don't**

- Don't turn the head 45 degrees or switch to a side profile. The model is 3/4-front.
- Don't let pupils escape the lenses or clip through the teal rim.
- Don't put a 3D face-rig or a mesh warp on the raster.
- Don't track the cursor around the whole page; it reads as a toy, not a guide.

### 4.4 Hero wave

Once, on first paint of the hero (or the first time the hero scrolls into view). After it settles, Avi returns to `idle`. An optional wink may follow, also once.

Because the PFP has no hands, the preferred v1 wave is a **hand and short coral sleeve entering from the bottom-right**, waving, and leaving. If that layer is not ready, substitute a **head tilt toward the visitor plus one wink**. Do not draw a full body just to wave.

**Amplitude and timing**

- Total: 0.8–1.2 seconds, `spring-character`, then `spring-character-soft` to settle.
- Hand rotation: about 20–30 degrees, two small beats, not a windshield wiper.
- Shoulder hike: 4–8px if the sleeve is connected to the hoodie.
- Squash/stretch: at most 4–6% on the waving arm, never on the head outline.

**Do**

- Play it once per visit (session storage is enough). No looping wave.
- Keep the outline language identical to the PFP.
- Let breath continue underneath, or pause it for the one-shot and resume.

**Don't**

- Don't lip-sync a "hello," add a speech bubble, or open the mouth into a new viseme.
- Don't loop the wave, or play it every time a section pins.
- Don't use a video model of the PFP waving.
- Don't add confetti, sparkle orbits, or a second arm.

### 4.5 Per-beat reactions

Named moods only, from `DESIGN_RULES.md` §5. Trigger them from the story beats and from real events, not at random. Two color variants of a mood are unnecessary; Avi has one wardrobe. Do not add hearts, laser eyes, crowns, robot parts, sweat drops, a red X, dollar signs, or a fireworks "successBounce."

| Beat | Mood | What moves | Amplitude / spring | Do | Don't |
|---|---|---|---|---|---|
| Hero | `idle`, optional one-time `wink` after the wave | Breath, blinks, optional wave | float for breath; pop for the wink | Large, facing the visitor | A looping hello |
| Collect | `reading` | Eyes and head toward the post or the data card; mouth swaps to a quieter smile | soft spring, glance limits above | He is looking at the work | Scanning lasers, a ticker for eyes |
| Analyze | `thinking` | Gaze lifts or sits off; mouth closes a little; brows tick; the body is still | soft spring, then a hold | Stillness is the tell | A loading spinner halo, sparkle "compute" orbits |
| Trade (success) | `win`, then `idle` | Bigger smile swap; one small bounce | `spring-character-pop`; translateY 8–12px, scale at most 1.06, once | One bounce, then rest | Confetti, fireworks, green dollar signs, a loop |
| Trade (miss) | `oops`, then `idle` | Sheepish mouth; brows; maybe a small head dip (3–4px) | soft spring, no pop | Sheepish, not scared | Sweat, a red X, alarm colors, shaking |
| Watch | `idle` | Back to the visitor, quiet breath | float | Monitoring, not a screaming chart | Pulse on a number that is not changing |

`wink` is punctuation (acknowledgement), not a beat of its own, and never a loop.

---

## 5. `prefers-reduced-motion`

Honor `(prefers-reduced-motion: reduce)` in CSS and in JS / Rive, as specified in `DESIGN_RULES.md` §4 and in Apple's [Motion](https://developer.apple.com/design/human-interface-guidelines/motion) guidance: motion should be purposeful, and Reduce Motion should replace repetitive or bouncing animation with a still or a fade.

- Swap every spring for a **200–300ms opacity fade** using `ease-ui`. No bounce, no translation required to reveal content.
- Avi becomes the **static idle poster**, with an optional 200ms fade when the mood *image* changes. No breath, no blink loop, no wave, no autoplay.
- Never leave content at `opacity: 0` waiting on a motion handler or on a Rive load.
- Pre-rendered scene loops (if any) show a still poster and do not autoplay.
- Focus rings stay visible without relying on motion.
- `--avi-ease-ui-duration` already shortens in `tokens.css`; the JS springs and the Rive state machine must be switched in code as well.

---

## 6. First-hour plan

A concrete pass Avi (or an agent at his side) can finish in under an hour, before anyone opens the Rive editor. The output is a proof of breath, blink, and one hello, on the real PFP layers, with reduced-motion handled.

1. **Trace or cut the layers (about 15 minutes).** Open `frontend/public/avi-pfp.png` on a 400×400 artboard in Figma or Inkscape. Separate hoodie, neck/head, hair, glasses frame, two lenses, two pupils, two lids, nose, and the idle mouth. Name the layers as in §3. Export one SVG.
2. **Hook the breath (about 10 minutes).** Drop the SVG into the frontend. Animate only the hoodie (and a 1–2px head follow) with `spring-character-float`: stiffness 80, damping 18, mass 0.3, 3–5px or 1.5% scaleY, a 4-second cycle.
3. **Hook a random blink (about 15 minutes).** Scale or mask the lids on a 4–6 second randomized timeout (80–120ms close). Do not scale the glasses. About one in six is a double blink.
4. **Add one hello and reduced motion (about 15 minutes).** A button or a first-paint trigger plays either a wink (`spring-character-pop`) or a head tilt. Gate all of it on `prefers-reduced-motion: reduce`: if it is set, show the static SVG or a PNG poster and fade, no loops. Record a 10-second take and walk it against the do/don't lists in §4.

**Stop at the hour.** The next sitting is a Rive rebuild of the same layer names: four state-machine layers, `lookX` / `lookY`, and the mood swaps. Do not start that rebuild by re-tracing from a video model.

---

## 7. Sources

- WithAvi design rulebook, §4 Motion and §5 Illustration, `docs/DESIGN_RULES.md`
- Tokens, `shared/tokens.css`
- Phantom teardown (measured springs and easings), `docs/research/phantom-teardown.md`
- Gianluca Alla (agof), Phantom motion: [a-g-o-f.com/phantom](https://www.a-g-o-f.com/phantom)
- Bakken & Bæck, Phantom case: [bakkenbaeck.com/case/phantom](https://bakkenbaeck.com/case/phantom)
- Rive, State Machine Overview (timelines plus logic, several layers at once): [rive.app/docs/editor/state-machine/state-machine](https://rive.app/docs/editor/state-machine/state-machine)
- Duolingo, character animation with Rive state machines and idle behavior (borrow the structure, not lip-sync): [blog.duolingo.com/world-character-visemes](https://blog.duolingo.com/world-character-visemes/)
- Apple, Human Interface Guidelines, Motion (purposeful motion, Reduce Motion): [developer.apple.com/design/human-interface-guidelines/motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- Animade (characterful product animation; archive of the studio's work): [animade.tv](https://animade.tv/), [archive.animade.tv](https://archive.animade.tv/)

- Taste reference board (links only, do not copy the images): [WithAvi board](https://cursor.com/canvas/store-7d50f901-c704-443e-8108-0c1fbec93081/3e52c8c6-63d3-457b-b786-66a34c3a6e3b)
