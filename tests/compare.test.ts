import test from "node:test";
import assert from "node:assert/strict";
import { parseSelection, toCompareRow } from "../lib/compare.ts";
import { guides } from "../lib/guides.ts";

test("compare selection keeps known slugs, drops duplicates and caps at three", () => {
  const known = ["google", "github", "slack", "dropbox"];
  assert.deepEqual(parseSelection("?apps=google,nope,GitHub,google,slack,dropbox", known), ["google", "github", "slack"]);
  assert.deepEqual(parseSelection("", known), []);
  assert.deepEqual(parseSelection("?apps=<script>", known), []);
});

test("compare rows carry each guide's own values", () => {
  const g = guides.find((x) => x.slug === "dropbox")!;
  const r = toCompareRow(g);
  assert.equal(r.difficulty, g.difficulty);
  assert.equal(r.blockers.length, g.blockers.length);
  assert.equal(r.blockers.filter((b) => b.quoted).length, g.blockers.filter((b) => b.source).length);
  assert.equal(r.facts, g.facts?.length ?? 0);
});
