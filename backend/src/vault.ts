import { hashEmbed, cosine } from "@withavi/shared";

export type Note = { readonly id: string; readonly text: string };

export function relatedIds(notes: readonly Note[], threshold = 0.2): Map<string, string[]> {
  const vectors = notes.map((note) => ({ id: note.id, vector: hashEmbed(note.text) }));
  const links = new Map<string, string[]>();
  for (const note of vectors) {
    const ranked = vectors
      .filter((other) => other.id !== note.id)
      .map((other) => ({ id: other.id, score: cosine(note.vector, other.vector) }))
      .filter((item) => item.score >= threshold)
      .sort((left, right) => right.score - left.score)
      .slice(0, 5)
      .map((item) => item.id);
    links.set(note.id, ranked);
  }
  return links;
}

export function withRelated(markdown: string, related: readonly string[]): string {
  const title = markdown.match(/^title:\s*(.+)$/m)?.[1]?.trim() ?? "Note";
  const body = markdown
    .replace(/^---[\s\S]*?---\s*/, "")
    .replace(/\n## Related[\s\S]*$/, "")
    .trim();
  const list = related.length ? related.map((id) => `  - ${id}`).join("\n") : "  []";
  const section = related.length ? related.map((id) => `- [[${id}]]`).join("\n") : "None yet.";
  return `---\ntitle: ${title}\nrelated:\n${list}\n---\n\n${body}\n\n## Related\n\n${section}\n`;
}
