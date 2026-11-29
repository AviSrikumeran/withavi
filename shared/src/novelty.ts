import type { Recipe } from "./schema";

export function recipeVector(recipe: Recipe): number[] {
  return hashEmbed(`${recipe.layout}|${recipe.field}|${recipe.mood}|${recipe.headline}|${recipe.body}`);
}

export function cosineDistance(left: readonly number[], right: readonly number[]): number {
  let dot = 0;
  for (let i = 0; i < left.length; i += 1) dot += (left[i] ?? 0) * (right[i] ?? 0);
  return 1 - dot;
}

export function nearestDistance(recipe: Recipe, others: readonly Recipe[]): number {
  if (others.length === 0) return 1;
  const vector = recipeVector(recipe);
  return Math.min(...others.map((other) => cosineDistance(vector, recipeVector(other))));
}

function normalize(vector: number[]): number[] {
  const magnitude = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map((value) => value / magnitude);
}

export const EMBEDDING_DIM = 32;

export function hashEmbed(text: string): number[] {
  const vector = new Array<number>(EMBEDDING_DIM).fill(0);
  for (const word of text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)) {
    let hash = 0;
    for (let i = 0; i < word.length; i += 1) hash = (hash * 33 + word.charCodeAt(i)) >>> 0;
    vector[hash % EMBEDDING_DIM] += 1;
  }
  return normalize(vector);
}

export function cosine(left: readonly number[], right: readonly number[]): number {
  let dot = 0;
  for (let i = 0; i < left.length; i += 1) dot += (left[i] ?? 0) * (right[i] ?? 0);
  return dot;
}
