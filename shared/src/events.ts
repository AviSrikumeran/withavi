import { Either, Schema } from "effect";
import { contentHash } from "./hash";
import {
  RAW_POST_KEYS,
  SCHEMA_VERSION,
  type EventKind,
  type StoredEvent,
  XPostPayload,
} from "./schema";

export function makeEvent(input: {
  readonly kind: EventKind;
  readonly entityId: string | null;
  readonly parentId: string | null;
  readonly actor: string;
  readonly provenance: Readonly<Record<string, unknown>>;
  readonly payload: unknown;
  readonly ts: string;
}): StoredEvent {
  const identity = {
    kind: input.kind,
    entityId: input.entityId,
    parentId: input.parentId,
    schemaVersion: SCHEMA_VERSION,
    provenance: input.provenance,
    payload: input.payload,
  };
  const hash = contentHash(identity);
  return {
    id: hash,
    ts: input.ts,
    kind: input.kind,
    entityId: input.entityId,
    parentId: input.parentId,
    actor: input.actor,
    schemaVersion: SCHEMA_VERSION,
    contentHash: hash,
    provenance: input.provenance,
    payload: input.payload,
  };
}

export function rawPostKey(payload: unknown): string | null {
  if (payload === null || typeof payload !== "object") return null;
  for (const key of RAW_POST_KEYS) {
    if (Object.prototype.hasOwnProperty.call(payload, key)) return key;
  }
  return null;
}

/** X Developer Agreement clause (k): X content is retrieval and scoring only. */
export function allowsTrainingExport(kind: string): boolean {
  return !kind.startsWith("x_post");
}

export function decodeXPost(payload: unknown): Either.Either<typeof XPostPayload.Type, string> {
  const banned = rawPostKey(payload);
  if (banned) return Either.left(`raw post field "${banned}" is not stored`);
  const decoded = Schema.decodeUnknownEither(XPostPayload)(payload);
  if (Either.isLeft(decoded)) return Either.left("x_post payload does not match the schema");
  return Either.right(decoded.right);
}
