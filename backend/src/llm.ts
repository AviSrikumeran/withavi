import { Effect, Either, Schema } from "effect";
import { Recipe, type Recipe as RecipeT } from "@withavi/shared";

export class ModelError extends Error {
  readonly _tag = "ModelError";
  constructor(message: string) {
    super(message);
  }
}

/** Live gateway call. The mock path does not import this. */
export const completeText = (modelId: string, prompt: string) =>
  Effect.tryPromise({
    try: async () => {
      const { generateText } = await import("ai");
      const { gateway } = await import("@ai-sdk/gateway");
      const result = await generateText({
        model: gateway(modelId),
        prompt,
      });
      return result.text;
    },
    catch: (cause) => new ModelError(cause instanceof Error ? cause.message : "model call failed"),
  });

export async function liveRecipes(input: {
  slot: RecipeT["slot"];
  generation: number;
  count: number;
  divergence: string;
  parent: RecipeT | null;
}): Promise<RecipeT[]> {
  const model = process.env.GENERATOR_MODEL;
  if (!model) throw new ModelError("GENERATOR_MODEL is not set");
  const text = await Effect.runPromise(completeText(model, [
    "Return JSON only: {\"recipes\": [ ... ]} with",
    String(input.count),
    "recipe objects for slot",
    input.slot,
    "Generation",
    String(input.generation),
    "Diverge from this program:",
    input.divergence,
    "Do not reuse this headline:",
    input.parent?.headline ?? "(none)",
    "Use only token names already in the recipe schema. First person. No banned marketing words.",
  ].join("\n")));
  const parsed = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)) as { recipes?: unknown[] };
  const recipes: RecipeT[] = [];
  for (const item of parsed.recipes ?? []) {
    const decoded = Schema.decodeUnknownEither(Recipe)(item);
    if (Either.isRight(decoded)) recipes.push(decoded.right);
  }
  return recipes;
}

export async function liveCritique(recipe: RecipeT, tasteItems: readonly string[]) {
  const model = process.env.CRITIC_MODEL;
  if (!model) throw new ModelError("CRITIC_MODEL is not set");
  if (model === process.env.GENERATOR_MODEL) {
    throw new ModelError("Critic model must differ from the generator");
  }
  const text = await Effect.runPromise(completeText(model, [
    "Reply with one JSON object only. Keys: variant_id, scores.brand, scores.novelty, scores.a11y, scores.motion (integers 0-10), rule_hits, verdict (keep|drop|ask_avi), reason (max 200 chars).",
    tasteItems.join("\n"),
    JSON.stringify(recipe),
  ].join("\n")));
  try {
    return JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)) as unknown;
  } catch {
    return text;
  }
}
