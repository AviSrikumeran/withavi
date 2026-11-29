import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { project, type StoredEvent } from "@withavi/shared";

export type Snapshot = {
  events: StoredEvent[];
  report?: { reason?: string } | null;
};

export async function loadSnapshot(): Promise<Snapshot> {
  try {
    const text = await readFile(join(process.cwd(), "content", "snapshot.json"), "utf8");
    const parsed = JSON.parse(text) as Snapshot;
    return { events: parsed.events ?? [], report: parsed.report ?? null };
  } catch {
    return { events: [] };
  }
}

export async function loadState() {
  const snapshot = await loadSnapshot();
  return { snapshot, state: project(snapshot.events) };
}
