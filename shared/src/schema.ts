import { Schema } from "effect";

export const SCHEMA_VERSION = 1 as const;

export const Recipe = Schema.Struct({
  slot: Schema.Literal(
    "hero",
    "beat-collect",
    "beat-analyze",
    "beat-trade",
    "beat-watch",
    "closer",
  ),
  layout: Schema.Literal("avi-left", "avi-right", "stack"),
  field: Schema.Literal(
    "paper",
    "paper-raised",
    "paper-sunken",
    "lens",
    "coral-tint",
    "teal-tint",
    "brown-tint",
  ),
  text: Schema.Literal("ink", "paper"),
  secondary: Schema.Literal("hair"),
  mood: Schema.Literal("idle", "thinking", "reading", "wink", "win", "oops"),
  sticker: Schema.Boolean,
  inkInset: Schema.Boolean,
  headline: Schema.String.pipe(Schema.nonEmptyString()),
  body: Schema.String.pipe(Schema.nonEmptyString()),
  chip: Schema.NullOr(
    Schema.Struct({
      label: Schema.String.pipe(Schema.nonEmptyString()),
      value: Schema.String.pipe(Schema.nonEmptyString()),
    }),
  ),
  control: Schema.NullOr(
    Schema.Struct({
      label: Schema.String.pipe(Schema.nonEmptyString()),
      fill: Schema.Literal("coral", "teal"),
      labelColor: Schema.Literal("ink", "paper"),
    }),
  ),
  radius: Schema.Literal("xs", "sm", "md", "lg", "xl"),
  motion: Schema.Literal(
    "none",
    "ease-ui",
    "ease-ui-short",
    "ease-hero",
    "spring-character",
    "spring-character-float",
    "spring-character-pop",
  ),
  motionTarget: Schema.Literal("ui", "avi"),
  fontDisplay: Schema.Literal("Bricolage Grotesque"),
  fontData: Schema.Literal("Azeret Mono"),
  minFontPx: Schema.Number.pipe(Schema.greaterThanOrEqualTo(13)),
  headlineWeight: Schema.Literal(400),
  icons: Schema.Array(Schema.String),
});

export type Recipe = typeof Recipe.Type;

export const eventKinds = [
  "loop.started",
  "loop.stopped",
  "variant.generated",
  "variant.gated",
  "variant.scored",
  "variant.promoted",
  "variant.picked",
  "x_post.ingested",
  "note.related",
  "task.failed",
] as const;

export const EventKind = Schema.Literal(...eventKinds);
export type EventKind = typeof EventKind.Type;

/** Post id and scores only. Full post text is rejected. */
export const XPostPayload = Schema.Struct({
  postId: Schema.String.pipe(Schema.nonEmptyString()),
  scores: Schema.Record({ key: Schema.String, value: Schema.Number }),
});
export type XPostPayload = typeof XPostPayload.Type;

export const RAW_POST_KEYS = ["text", "fullText", "postText", "rawText"] as const;

export const StoredEvent = Schema.Struct({
  id: Schema.String,
  ts: Schema.String,
  kind: EventKind,
  entityId: Schema.NullOr(Schema.String),
  parentId: Schema.NullOr(Schema.String),
  actor: Schema.String,
  schemaVersion: Schema.Literal(SCHEMA_VERSION),
  contentHash: Schema.String,
  provenance: Schema.Record({ key: Schema.String, value: Schema.Unknown }),
  payload: Schema.Unknown,
});

export type StoredEvent = typeof StoredEvent.Type;
