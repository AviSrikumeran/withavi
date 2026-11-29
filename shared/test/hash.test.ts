import assert from "node:assert/strict";
import test from "node:test";
import { contentHash, allowsTrainingExport } from "../src/index";

test("content hashes ignore key order", () => {
  assert.equal(contentHash({ b: 1, a: 2 }), contentHash({ a: 2, b: 1 }));
});

test("x posts are never a training export", () => {
  assert.equal(allowsTrainingExport("x_post.ingested"), false);
  assert.equal(allowsTrainingExport("variant.picked"), true);
});
