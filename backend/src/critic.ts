import type { Recipe } from "@withavi/shared";
import { tasteRules } from "./taste";

export const CRITIC_MODEL = "mock-critic";

const cta = /\b(get started|sign up|signup|download)\b/i;
const offPalette = /\b(purple|neon|memphis|indigo|violet)\b|red\/green|profit and loss/i;

/** Deterministic stand-in for the other model. It does not share code with the generator. */
export function critique(recipe: Recipe, tasteItems: readonly string[]): { score: number; notes: string[] } {
  let score = 6;
  const notes: string[] = [];
  const copy = [recipe.headline, recipe.body, recipe.control?.label ?? ""].join(" ");
  const rubric = tasteItems.join("\n");
  if (/^I\b/.test(recipe.headline)) {
    score += 1.5;
    notes.push("first person");
  }
  if (!recipe.headline.includes("!")) score += 0.5;
  if (recipe.body.length >= 40 && recipe.body.length <= 280) score += 0.5;
  if (recipe.slot.startsWith("beat-") && recipe.field !== "paper") score += 0.5;
  if (recipe.slot === "hero" && recipe.sticker) score += 0.5;
  if (recipe.sticker && recipe.slot !== "hero") score -= 0.5;
  if (rubric.includes("Coral, teal, and warm brown")) {
    score += 0.5;
    notes.push("trio");
  }
  if (cta.test(copy)) {
    score -= 4;
    notes.push("cta");
  }
  if (offPalette.test(copy)) {
    score -= 3;
    notes.push("off-palette");
  }
  if (tasteItems.length < 5) {
    score -= 2;
    notes.push("rubric missing");
  } else {
    notes.push(`rubric:${tasteItems.length}`);
  }
  return { score: Math.round(Math.max(0, Math.min(10, score)) * 10) / 10, notes };
}

export { tasteRules };
