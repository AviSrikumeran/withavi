import { Schema } from "effect";

const Score = Schema.Number.pipe(Schema.int(), Schema.between(0, 10));

/** Strict critic reply. Extra keys fail decoding. */
export const CriticVerdict = Schema.Struct({
  variant_id: Schema.String.pipe(Schema.nonEmptyString()),
  scores: Schema.Struct({
    brand: Score,
    novelty: Score,
    a11y: Score,
    motion: Score,
  }),
  rule_hits: Schema.Array(Schema.String),
  verdict: Schema.Literal("keep", "drop", "ask_avi"),
  reason: Schema.String.pipe(Schema.maxLength(200)),
});

export type CriticVerdict = typeof CriticVerdict.Type;

export const decodeCriticVerdict = Schema.decodeUnknownEither(CriticVerdict, {
  onExcessProperty: "error",
});
