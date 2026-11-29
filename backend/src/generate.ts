import { defaultRecipes, type Recipe } from "@withavi/shared";

export const GENERATOR_MODEL = "mock-generator";

const banks: Record<Recipe["slot"], readonly { headline: string; body: string }[]> = {
  hero: [
    {
      headline: "I read X so you don't have to.",
      body: "I collect posts and market data, rank what is worth keeping, and act on Phantom. This page is the watch.",
    },
    {
      headline: "I keep the loud part off this page.",
      body: "Posts arrive messy. I read them beside the market, then I rank what deserves a second look.",
    },
    {
      headline: "I watch the market from a quiet chair.",
      body: "X is where the posts are. Phantom is where I act. The work between them is ranking.",
    },
  ],
  "beat-collect": [
    {
      headline: "I read the posts and the prices together.",
      body: "A post is a claim. A price is a fact. I hold both before I rank anything.",
    },
    {
      headline: "I sit with the feed before I decide.",
      body: "I take the post, I take the tape, and I do not rank until both are in hand.",
    },
    {
      headline: "I collect two kinds of evidence.",
      body: "Words from X. Numbers from the market. I keep them in one record.",
    },
  ],
  "beat-analyze": [
    {
      headline: "I turn what I read into numbers.",
      body: "Granite 4.2 ranks each post against the market. I keep every rank.",
    },
    {
      headline: "I give each post a rank and a shelf.",
      body: "Granite 4.2 does the weighing. I archive the result so I can look again tomorrow.",
    },
    {
      headline: "I rank first. I trade second.",
      body: "A number is how I remember a post. Granite 4.2 writes that number. I file it.",
    },
  ],
  "beat-trade": [
    {
      headline: "I act on Phantom when a rank is worth it.",
      body: "If the rank is quiet, I leave it. If it is clear, I trade it.",
    },
    {
      headline: "I place the trade, then I step back.",
      body: "Phantom is the venue. I do not decorate the ticket. I either act or I wait.",
    },
    {
      headline: "I only move when the rank is clear.",
      body: "A weak rank stays on the shelf. A clear one goes to Phantom.",
    },
  ],
  "beat-watch": [
    {
      headline: "I stay with the record.",
      body: "I keep the archive current through the day. Nothing on this card flashes.",
    },
    {
      headline: "I keep an eye on the shelf.",
      body: "Ranks change slowly. I write the change down. I do not shout about it.",
    },
    {
      headline: "I am here after the trade, too.",
      body: "The record does not close when the order does. I stay with it.",
    },
  ],
  closer: [
    {
      headline: "Avinash built me.",
      body: "He wanted a calm record of a loud market. I keep that record.",
    },
    {
      headline: "This is his project. I do the watching.",
      body: "Avinash built the loop. I read, I rank, and I act on Phantom for him.",
    },
    {
      headline: "You are looking over my shoulder.",
      body: "Avinash is the person who built me. There is nothing to sign and nothing to download.",
    },
  ],
};

const layouts: Recipe["layout"][] = ["avi-left", "avi-right", "stack"];
const fields: Record<Recipe["slot"], Recipe["field"][]> = {
  hero: ["paper", "paper-sunken", "paper-raised"],
  "beat-collect": ["teal-tint", "lens", "paper-sunken"],
  "beat-analyze": ["brown-tint", "paper-sunken", "lens"],
  "beat-trade": ["coral-tint", "brown-tint", "lens"],
  "beat-watch": ["lens", "teal-tint", "paper-sunken"],
  closer: ["paper", "paper-raised", "paper-sunken"],
};

const moods: Record<Recipe["slot"], Recipe["mood"]> = {
  hero: "idle",
  "beat-collect": "reading",
  "beat-analyze": "thinking",
  "beat-trade": "win",
  "beat-watch": "idle",
  closer: "wink",
};

function offset(text: string): number {
  return [...text].reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

export function mockRecipes(input: {
  readonly slot: Recipe["slot"];
  readonly generation: number;
  readonly count: number;
  readonly divergence: string;
  readonly parent: Recipe | null;
}): Recipe[] {
  const shift = offset(input.divergence) + input.generation * 3;
  const recipes: Recipe[] = [];
  for (let index = 0; index < input.count; index += 1) {
    const base = defaultRecipes[input.slot];
    const line = banks[input.slot][(shift + index) % banks[input.slot].length]!;
    let layout = layouts[(shift + index) % layouts.length]!;
    let field = fields[input.slot][(shift + index) % fields[input.slot].length]!;
    if (input.parent && layout === input.parent.layout) {
      layout = layouts[(layouts.indexOf(layout) + 1) % layouts.length]!;
    }
    if (input.parent && field === input.parent.field) {
      const options = fields[input.slot];
      field = options[(options.indexOf(field) + 1) % options.length]!;
    }
    recipes.push({
      ...base,
      layout,
      field,
      headline: line.headline,
      body: line.body,
      mood: moods[input.slot],
      sticker: input.slot === "hero" && index === 0,
      inkInset: input.slot === "beat-trade" && index === 0,
    });
  }
  return recipes;
}
