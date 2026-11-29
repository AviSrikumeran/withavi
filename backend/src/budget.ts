import { parse } from "yaml";
import type { Recipe } from "@withavi/shared";

export type Budget = {
  readonly variantsPerRound: number;
  readonly maxRoundsPerSlot: number;
  readonly plateauEpsilon: number;
  readonly plateauRounds: number;
  readonly maxGateFailures: number;
  readonly noveltyMinDistance: number;
  readonly maxVariantsPerDay: number;
  readonly scoreThreshold: number;
};

export const parseBudget = (text: string): Budget => {
  const raw = parse(text) as Partial<Budget>;
  const budget: Budget = {
    variantsPerRound: raw.variantsPerRound ?? 3,
    maxRoundsPerSlot: raw.maxRoundsPerSlot ?? 4,
    plateauEpsilon: raw.plateauEpsilon ?? 0.2,
    plateauRounds: raw.plateauRounds ?? 2,
    maxGateFailures: raw.maxGateFailures ?? 3,
    noveltyMinDistance: raw.noveltyMinDistance ?? 0.08,
    maxVariantsPerDay: raw.maxVariantsPerDay ?? 12,
    scoreThreshold: raw.scoreThreshold ?? 8,
  };
  if (budget.maxRoundsPerSlot < 3 || budget.maxRoundsPerSlot > 5) {
    throw new Error("maxRoundsPerSlot must stay between 3 and 5");
  }
  if (budget.variantsPerRound < 3 || budget.variantsPerRound > 5) {
    throw new Error("variantsPerRound must stay between 3 and 5");
  }
  return budget;
};

export const parseProgram = (markdown: string): { slot: Recipe["slot"] | "auto"; divergence: string } => {
  const match = markdown.match(/^slot:\s*(\S+)\s*$/m);
  const slot = match?.[1] ?? "auto";
  const known = ["hero", "beat-collect", "beat-analyze", "beat-trade", "beat-watch", "closer", "auto"];
  if (!known.includes(slot)) throw new Error(`program.md slot is not a recipe slot: ${slot}`);
  return { slot: slot as Recipe["slot"] | "auto", divergence: markdown.trim() };
};
