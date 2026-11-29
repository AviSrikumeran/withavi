import assert from "node:assert/strict";
import test from "node:test";
import { pagesBasePath, withBase } from "../lib/base-path";

test("an empty base path is the custom-domain root", () => {
  assert.equal(pagesBasePath(""), "");
  assert.equal(pagesBasePath("/"), "");
  assert.equal(pagesBasePath("  "), "");
  assert.equal(withBase("/avi-pfp.png", ""), "/avi-pfp.png");
  assert.equal(withBase("/lab/hero/abc/", ""), "/lab/hero/abc/");
});

test("the github.io base path prefixes site paths only", () => {
  assert.equal(pagesBasePath("/withavi"), "/withavi");
  assert.equal(pagesBasePath("/withavi/"), "/withavi");
  assert.equal(pagesBasePath("withavi"), "/withavi");
  assert.equal(withBase("/avi-pfp.png", "/withavi"), "/withavi/avi-pfp.png");
  assert.equal(withBase("#collect", "/withavi"), "#collect");
  assert.equal(withBase("https://x.com/avisrikumeran", "/withavi"), "https://x.com/avisrikumeran");
});

test("a base path that is not a site path fails", () => {
  assert.throws(() => pagesBasePath("//evil.example"), /BASE_PATH/);
  assert.throws(() => pagesBasePath("/withavi?x=1"), /BASE_PATH/);
});
