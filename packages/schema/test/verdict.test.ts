import assert from "node:assert/strict";
import test from "node:test";
import { Either } from "effect";
import { decodeCriticVerdict } from "../src/index";

const ok = {
  variant_id: "hero-1",
  scores: { brand: 8, novelty: 7, a11y: 9, motion: 8 },
  rule_hits: ["trio"],
  verdict: "keep",
  reason: "On brand.",
};

test("a valid critic reply decodes", () => {
  const decoded = decodeCriticVerdict(ok);
  assert.equal(decoded._tag, "Right");
});

test("extra keys and bad scores fail", () => {
  assert.equal(decodeCriticVerdict({ ...ok, notes: "nope" })._tag, "Left");
  assert.equal(decodeCriticVerdict({ ...ok, scores: { ...ok.scores, brand: 11 } })._tag, "Left");
  assert.equal(decodeCriticVerdict({ ...ok, reason: "x".repeat(201) })._tag, "Left");
  assert.ok(Either.isLeft(decodeCriticVerdict("not json")));
});
