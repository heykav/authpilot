// Integrity of the hand-checked data: blocker quotes, Composio catalog status, difficulty vocabulary and the quota.
import test from "node:test";
import assert from "node:assert/strict";
import { guides } from "../lib/guides.ts";
import { blockerSources } from "../lib/blocker-sources.ts";
import { composioCatalog, composioFor } from "../lib/composio-catalog.ts";
import { takeCheck, memoryDb, ANON_DAILY_LIMIT } from "../lib/quota.ts";

test("every blocker source points at a real concise-guide blocker and carries an official HTTPS quote", () => {
  for (const [key, s] of Object.entries(blockerSources)) {
    const [slug] = key.split("/");
    const g = guides.find((x) => x.slug === slug && x.tier === "concise");
    assert.ok(g, `${key}: no concise guide`);
    assert.ok(g!.blockers.some((b) => b.source?.quote === s.quote), `${key}: not attached`);
    assert.match(s.url, /^https:\/\//);
    assert.ok(s.quote.length >= 25 && s.quote.length <= 240, `${key}: quote length`);
  }
});

test("blockers without a quote are notes, and no unsourced blocker repeats the claims we could not find", () => {
  const fb = guides.find((g) => g.slug === "facebook")!;
  assert.ok(!fb.blockers.some((b) => /screencast/i.test(b.detail)), "screencast claim had no source");
  const concise = guides.filter((g) => g.tier === "concise").flatMap((g) => g.blockers);
  assert.ok(concise.filter((b) => b.source).length >= 45);
});

test("Composio status comes from the catalog check for every guide, anchors included", () => {
  for (const g of guides) {
    assert.deepEqual(g.composio, composioFor(g.slug));
    assert.equal(g.managed, g.composio.kind === "managed");
    assert.doesNotMatch(g.decision, /^Check whether Composio/);
  }
  assert.equal(composioFor("kajabi").kind, "absent");
  assert.equal(composioFor("slack").kind, "managed");
  assert.equal(composioFor("plaid").kind, "keys");
  assert.equal(composioFor("shopify").kind, "own-app");
  assert.equal(Object.keys(composioCatalog).length + guides.filter((g) => !composioCatalog[g.slug]).length, guides.length);
});

test("one difficulty vocabulary everywhere", () => {
  for (const g of guides) assert.ok(["Easy", "Moderate", "Hard"].includes(g.difficulty), g.slug);
});

test("server quota: anonymous callers are capped per day and the counter keys are hashed", async () => {
  const db = memoryDb();
  const now = new Date("2026-12-05T10:00:00Z");
  const results = [];
  for (let i = 0; i < ANON_DAILY_LIMIT + 1; i++) results.push((await takeCheck(db, { who: "203.0.113.9", signedIn: false, salt: "s", now })).ok);
  assert.deepEqual(results, [...Array(ANON_DAILY_LIMIT).fill(true), false]);
  assert.ok((await takeCheck(db, { who: "203.0.113.9", signedIn: false, salt: "s", now: new Date("2026-12-06T00:00:01Z") })).ok, "resets next day");
  assert.ok((await takeCheck(db, { who: "a@b.c", signedIn: true, salt: "s", now })).ok, "signed-in users have their own bucket");
  for (const k of db.rows.keys()) assert.doesNotMatch(k, /203|@/);
});
