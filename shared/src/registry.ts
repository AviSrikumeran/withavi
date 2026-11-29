/** Slots the site knows. Only `generates: true` slots are proposed by the loop. */

export const registry = {
  nav: {
    generates: false,
    description: "Wordmark and in-page anchors. Fixed component.",
  },
  "avi-pose": {
    generates: false,
    description:
      "Mood axis (idle, reading, thinking, wink, win, oops) carried on hero and beat recipes. Not a separate generated file.",
  },
  hero: { generates: true, description: "Opening. Avi is large." },
  "beat-collect": { generates: true, description: "Collect. Avi reads." },
  "beat-analyze": { generates: true, description: "Analyze. Avi thinks." },
  "beat-trade": { generates: true, description: "Trade. Avi acts." },
  "beat-watch": { generates: true, description: "Watch. Avi stays." },
  closer: { generates: true, description: "Who built this." },
} as const;

export type SlotId = keyof typeof registry;

export const generatableSlots = (
  Object.keys(registry) as SlotId[]
).filter((slot): slot is Exclude<SlotId, "nav" | "avi-pose"> => registry[slot].generates);
