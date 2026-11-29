---
version: "alpha"
name: WithAvi
description: Calm showcase of Avi. Paper, ink, coral, teal, and warm brown. Bricolage Grotesque at regular weight.
colors:
  primary: "#F05454"
  ink: "#1C1400"
  paper: "#FFF6E8"
  hair: "#382D17"
  teal: "#556D59"
  skin: "#AB6626"
  lens: "#F1DAAE"
  coral-tint: "#FCDFD3"
  teal-tint: "#E7E1D3"
  brown-tint: "#F0E0D0"
  on-primary: "#1C1400"
  on-teal: "#FFF6E8"
typography:
  display:
    fontFamily: Bricolage Grotesque
    fontSize: 96px
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: -0.025em
  body:
    fontFamily: Bricolage Grotesque
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: 0em
  data:
    fontFamily: Azeret Mono
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.45
rounded:
  sm: 12px
  md: 16px
  xl: 32px
spacing:
  sm: 12px
  md: 16px
  lg: 24px
  story: 168px
motion:
  ui:
    duration: 400ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  hero:
    duration: 1400ms
    delay: 300ms
    timingFunction: cubic-bezier(0.65, 0, 0.35, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    padding: 12px
    typography: "{typography.body}"
  button-secondary:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.on-teal}"
    rounded: "{rounded.sm}"
    padding: 12px
    typography: "{typography.body}"
  story-card:
    backgroundColor: "{colors.coral-tint}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: 48px
    typography: "{typography.body}"
---

## Overview

WithAvi is a showcase, not a product. The north star is calm in a predatory market. Avi the character carries the motion. The UI glides. Exact values and the pre-ship checklist live in `docs/DESIGN_RULES.md`. This file is the token layer agents can lint.

## Colors

Coral is the one loud hue, from the hoodie. Teal is the glasses and the focus ring. Warm brown is the skin, the hair, and the secondary text. Paper is `#FFF6E8`, ink is `#1C1400`. A screen that is only coral on cream fails. Mouth orange is not a UI color.

## Typography

Bricolage Grotesque for display and body, weight 400, optical size high on headlines. Azeret Mono is for tickers, scores, and timestamps only. Sentence case. Nothing below 13px.

## Layout

Sticky story cards, one idea each, pin at 104px. Radius 32px is only those cards. Body copy is left aligned, about 45 to 80 characters. The hero may put Avi beside the line. It does not center a paragraph.

## Elevation & Depth

Most surfaces have no shadow. One floating data chip may use the ink-tinted float shadow. Focus is a 3px teal outline, not a glow.

## Shapes

Inputs 8px, buttons 12px, data chips 16px, story cards 32px. A pill is allowed for the single in-page control.

## Motion & Micro-interaction

Springs are for Avi. UI uses the quint-out ease at 400ms, transform and opacity only. One hero entrance. `prefers-reduced-motion` drops the spring to a still frame. Content is visible without JavaScript.

## Voice & Content Strategy

Avi speaks in the first person. The hero line is "I read X so you don't have to." Avinash is named in the closer. No signup, no download, no banned marketing words.

## Components

- **Primary control** (`button-primary`): coral fill, ink label. Example label: "Watch how it works".
- **Secondary control** (`button-secondary`): teal fill, paper label.
- **Story card** (`story-card`): one beat, its own pastel, 32px radius.

## Do's and Don'ts

Do use the PFP trio and thick ink outlines. Do keep Granite named only inside the Analyze beat, as the engine of the work.

Don't use purple, pure white, pure black, red and green as alarm colors, sparkle icons, or a generic three-card hero.
