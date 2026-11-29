import type { Recipe } from "@withavi/shared";
import type { CriticVerdict } from "@withavi/schema";
import { tasteRules } from "./taste";

export const CRITIC_MODEL = "mock-critic";

const cta = /\b(get started|sign up|signup|download)\b/i;
const offPalette = /\b(purple|neon|memphis|indigo|violet)\b|red\/green|profit and loss/i;

function clamp(score: number): number {
  return Math.max(0, Math.min(10, Math.round(score)));
}

/** Deterministic stand-in. The cycle still decodes this object as CriticVerdict. */
export function critique(recipe: Recipe, tasteItems: readonly string[]): CriticVerdict {
  let score = 6;
  const hits: string[] = [];
  const copy = [recipe.headline, recipe.body, recipe.control?.label ?? ""].join(" ");
  const rubric = tasteItems.join("\n");
  if (/^I\b/.test(recipe.headline)) score += 1.5;
  if (!recipe.headline.includes("!")) score += 0.5;
  if (recipe.body.length >= 40 && recipe.body.length <= 280) score += 0.5;
  if (recipe.slot.startsWith("beat-") && recipe.field !== "paper") score += 0.5;
  if (recipe.slot === "hero" && recipe.sticker) score += 0.5;
  if (recipe.sticker && recipe.slot !== "hero") score -= 0.5;
  if (rubric.includes("Coral, teal, and warm brown")) {
    score += 0.5;
    hits.push("trio");
  }
  if (cta.test(copy)) {
    score -= 4;
    hits.push("cta");
  }
  if (offPalette.test(copy)) {
    score -= 3;
    hits.push("off-palette");
  }
  const brand = clamp(score);
  return {
    variant_id: recipe.slot,
    scores: { brand, novelty: brand, a11y: brand, motion: brand },
    rule_hits: hits,
    verdict: brand >= 8 ? "keep" : "drop",
    reason: (hits.join(", ") || "scored").slice(0, 200),
  };
}

export function flatVerdict(variantId: string, score: number): CriticVerdict {
  const n = clamp(score);
  return {
    variant_id: variantId,
    scores: { brand: n, novelty: n, a11y: n, motion: n },
    rule_hits: [],
    verdict: n >= 8 ? "keep" : "drop",
    reason: "scored",
  };
}

export { tasteRules };
