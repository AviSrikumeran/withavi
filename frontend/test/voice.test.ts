import assert from "node:assert/strict";
import test from "node:test";
import { defaultRecipes } from "@withavi/shared";

test("the hero line is the one Avi locked", () => {
  assert.equal(defaultRecipes.hero.headline, "I read X so you don't have to.");
});
