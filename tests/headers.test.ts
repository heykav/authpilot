// Regression: OAuth, session and research responses must never inherit a public cache rule.
import test from "node:test";
import assert from "node:assert/strict";
import nextConfig from "../next.config.ts";

type Rule = { source: string; headers: { key: string; value: string }[] };
const rules = (await nextConfig.headers!()) as Rule[];
const cacheFor = (path: string) => {
  // Next applies every matching rule; later rules win for the same header.
  let value: string | undefined;
  for (const r of rules) {
    const re = new RegExp(`^${r.source.replace(/:path\*/g, ".*").replace(/\/:path\*/g, "(/.*)?")}$`);
    if (re.test(path)) for (const h of r.headers) if (h.key === "Cache-Control") value = h.value;
  }
  return value;
};

test("auth, session and research responses are private, no-store", () => {
  for (const p of ["/api/auth/google", "/api/auth/callback", "/api/auth/logout", "/api/session", "/api/research"]) assert.equal(cacheFor(p), "private, no-store", p);
});
test("pages revalidate and the public API is cached for at most an hour", () => {
  assert.equal(cacheFor("/"), "public, max-age=0, must-revalidate");
  assert.equal(cacheFor("/guides/google"), "public, max-age=0, must-revalidate");
  assert.match(cacheFor("/api/guides") ?? "", /s-maxage=3600/);
  assert.match(cacheFor("/api/guides/google/markdown") ?? "", /s-maxage=3600/);
});
