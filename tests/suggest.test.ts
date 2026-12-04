import test from "node:test";
import assert from "node:assert/strict";
import { difficultyLevel, shortEffort, suggest } from "../lib/suggest.ts";

test("exact names rank first", () => {
  assert.equal(suggest("slack")[0].slug, "slack");
  assert.equal(suggest("Google")[0].slug, "google");
});

test("prefixes match as you type", () => {
  assert.ok(suggest("sal").some((g) => g.slug === "salesforce"));
  assert.ok(suggest("g").length > 0);
  assert.ok(suggest("g").length <= 6);
});

test("websites match by host", () => {
  assert.equal(suggest("https://www.github.com/settings")[0].slug, "github");
});

test("unknown apps and empty input suggest nothing", () => {
  assert.deepEqual(suggest(""), []);
  assert.deepEqual(suggest("zzqx-not-an-app"), []);
});

test("short effort drops parentheticals", () => {
  assert.equal(shortEffort("15 min (basic sign-in, tested) to 3 hours"), "15 min to 3 hours");
  assert.equal(shortEffort("1–2 hours"), "1–2 hours");
});

test("difficulty levels map both vocabularies", () => {
  assert.equal(difficultyLevel("Low"), 1);
  assert.equal(difficultyLevel("Moderate"), 2);
  assert.equal(difficultyLevel("Hard"), 3);
  assert.equal(difficultyLevel("Unknown"), 0);
});
