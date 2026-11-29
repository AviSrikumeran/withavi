export type Rulebook = {
  readonly bannedPhrases: readonly string[];
  readonly machineLines: readonly string[];
  readonly tasteLines: readonly string[];
};

const PROPER = new Set([
  "I",
  "X",
  "Avi",
  "Avinash",
  "WithAvi",
  "Phantom",
  "Granite",
  "IBM",
]);

export function loadRulebook(markdown: string): Rulebook {
  return {
    bannedPhrases: bannedFrom(markdown),
    machineLines: checklistLines(markdown, "machine"),
    tasteLines: checklistLines(markdown, "taste"),
  };
}

function checklistLines(markdown: string, kind: "machine" | "taste"): string[] {
  return markdown
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("- [ ]") && line.toLowerCase().includes(kind));
}

function bannedFrom(markdown: string): string[] {
  const start = markdown.indexOf("### Banned words and cadences");
  const end = markdown.indexOf("## 8. Pre-ship checklist");
  if (start < 0 || end < 0) {
    throw new Error("DESIGN_RULES.md is missing the banned-words section");
  }
  const block = markdown.slice(start, end);
  const phrases = new Set<string>();
  const comma = block.split("\n").find((line) => line.startsWith("unlock,"));
  if (!comma) throw new Error("DESIGN_RULES.md banned list was not found");
  for (const part of comma.split(",")) {
    const phrase = part.replace(/[“”".…]/g, "").trim().toLowerCase();
    if (phrase) phrases.add(phrase);
  }
  const extras = [
    "get started",
    "learn more",
    "submit",
    "click here",
    "download",
    "sign up",
    "book a demo",
    "to the moon",
    "aping in",
    "wagmi",
    "ngmi",
    "probably nothing",
    "100x",
    "diamond hands",
    "fast. secure. simple.",
    "build faster. ship smarter. scale further.",
    "not a feature. a platform.",
    "lorem ipsum",
    "john doe",
    "powered by granite",
    "powered by gpt",
    "powered by claude",
    "it's not just",
    "build the future of",
  ];
  for (const phrase of extras) phrases.add(phrase);
  return [...phrases];
}

export function bannedHits(text: string, phrases: readonly string[]): string[] {
  const hay = text.toLowerCase();
  const hits: string[] = [];
  for (const phrase of phrases) {
    if (phrase.includes(" ")) {
      if (hay.includes(phrase)) hits.push(phrase);
      continue;
    }
    const pattern = new RegExp(`\\b${phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if (pattern.test(hay)) hits.push(phrase);
  }
  return hits;
}

export function titleCaseWords(headline: string): string[] {
  return headline
    .replace(/[.“”'’]/g, "")
    .split(/\s+/)
    .filter((word) => /^[A-Z][a-z]/.test(word) && !PROPER.has(word));
}
