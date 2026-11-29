import { mkdir, readFile, appendFile } from "node:fs/promises";
import { join } from "node:path";
import { Context, Data, Effect, Layer } from "effect";
import type { StoredEvent } from "@withavi/shared";

export class StoreError extends Data.TaggedError("StoreError")<{
  readonly message: string;
}> {}

export class EventStore extends Context.Tag("EventStore")<
  EventStore,
  {
    readonly append: (
      event: StoredEvent,
    ) => Effect.Effect<{ readonly inserted: boolean }, StoreError>;
    readonly list: Effect.Effect<readonly StoredEvent[], StoreError>;
  }
>() {}

export const memoryLayer = (seed: readonly StoredEvent[] = []) => {
  const events: StoredEvent[] = [...seed];
  const ids = new Set(seed.map((event) => event.id));
  return Layer.succeed(EventStore, EventStore.of({
    append: (event) =>
      Effect.sync(() => {
        if (ids.has(event.id)) return { inserted: false };
        ids.add(event.id);
        events.push(event);
        return { inserted: true };
      }),
    list: Effect.sync(() => events.slice()),
  }));
};

const readJsonl = async (file: string): Promise<StoredEvent[]> => {
  const text = await readFile(file, "utf8").catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return "";
    throw error;
  });
  return text
    .split("\n")
    .filter((line) => line.trim().length > 0)
    .map((line) => JSON.parse(line) as StoredEvent);
};

export const fileLayer = (directory: string) => {
  const file = join(directory, "events.jsonl");
  return Layer.succeed(EventStore, EventStore.of({
    list: Effect.tryPromise({
      try: () => readJsonl(file),
      catch: (cause) => new StoreError({ message: String(cause) }),
    }),
    append: (event) =>
      Effect.tryPromise({
        try: async () => {
          await mkdir(directory, { recursive: true });
          const existing = await readJsonl(file);
          if (existing.some((row) => row.id === event.id)) return { inserted: false };
          await appendFile(file, `${JSON.stringify(event)}\n`);
          return { inserted: true };
        },
        catch: (cause) => new StoreError({ message: String(cause) }),
      }),
  }));
};

export type EventRow = {
  readonly id: string;
  readonly ts: string;
  readonly kind: string;
  readonly entity_id: string | null;
  readonly parent_id: string | null;
  readonly actor: string;
  readonly schema_version: number;
  readonly content_hash: string;
  readonly provenance: Readonly<Record<string, unknown>>;
  readonly payload: unknown;
};

export const toEventRow = (event: StoredEvent): EventRow => ({
  id: event.id,
  ts: event.ts,
  kind: event.kind,
  entity_id: event.entityId,
  parent_id: event.parentId,
  actor: event.actor,
  schema_version: event.schemaVersion,
  content_hash: event.contentHash,
  provenance: event.provenance,
  payload: event.payload,
});

export const fromEventRow = (row: EventRow): StoredEvent => ({
  id: row.id,
  ts: row.ts,
  kind: row.kind as StoredEvent["kind"],
  entityId: row.entity_id,
  parentId: row.parent_id,
  actor: row.actor,
  schemaVersion: 1,
  contentHash: row.content_hash,
  provenance: row.provenance,
  payload: row.payload,
});

export type EventTable = {
  readonly upsert: (row: EventRow) => Promise<{ readonly duplicate: boolean }>;
  readonly list: () => Promise<readonly EventRow[]>;
};

export const tableLayer = (table: EventTable) =>
  Layer.succeed(EventStore, EventStore.of({
    append: (event) =>
      Effect.tryPromise({
        try: async () => {
          const result = await table.upsert(toEventRow(event));
          return { inserted: !result.duplicate };
        },
        catch: (cause) => new StoreError({ message: String(cause) }),
      }),
    list: Effect.tryPromise({
      try: async () => (await table.list()).map(fromEventRow),
      catch: (cause) => new StoreError({ message: String(cause) }),
    }),
  }));

export const supabaseTable = (url: string, serviceKey: string): EventTable => {
  return {
    upsert: async (row) => {
      const { createClient } = await import("@supabase/supabase-js");
      const client = createClient(url, serviceKey, { auth: { persistSession: false } });
      const { error } = await client.from("events").upsert(row, {
        onConflict: "id",
        ignoreDuplicates: true,
      });
      if (error && error.code !== "23505") throw new Error(error.message);
      return { duplicate: Boolean(error) };
    },
    list: async () => {
      const { createClient } = await import("@supabase/supabase-js");
      const client = createClient(url, serviceKey, { auth: { persistSession: false } });
      const { data, error } = await client.from("events").select("*").order("ts", { ascending: true });
      if (error) throw new Error(error.message);
      return (data ?? []) as EventRow[];
    },
  };
};

/** ClickHouse is a later copy of `events`. The mapper is real. The client is not wired. */
export const CLICKHOUSE_EVENTS_DDL = `
CREATE TABLE IF NOT EXISTS events (
  id String,
  ts DateTime64(3),
  kind LowCardinality(String),
  entity_id String,
  parent_id String,
  actor LowCardinality(String),
  schema_version UInt16,
  content_hash String,
  provenance String,
  payload String
) ENGINE = MergeTree
ORDER BY (kind, ts, id)
`.trim();

export const toClickHouseRow = (event: StoredEvent) => ({
  ...toEventRow(event),
  provenance: JSON.stringify(event.provenance),
  payload: JSON.stringify(event.payload),
});

export const clickHouseLayer = Layer.succeed(EventStore, EventStore.of({
  append: () =>
    Effect.fail(new StoreError({
      message: "TODO: ClickHouse writes are not wired. See docs/clickhouse.md",
    })),
  list: Effect.fail(new StoreError({
    message: "TODO: ClickHouse reads are not wired. See docs/clickhouse.md",
  })),
}));
