import test from "node:test";
import assert from "node:assert/strict";
import { getSession, googleSignInStatus, pkceChallenge, safeNext, signValue, validateIdToken, verifyValue } from "../lib/auth.ts";

const SECRET = "test-secret-at-least-16-chars";
const now = Date.UTC(2026, 11, 5);
const idToken = (claims: Record<string, unknown>) => `h.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.s`;
const good = { iss: "https://accounts.google.com", aud: "cid", nonce: "n1", exp: now / 1000 + 600, email: "a@b.co", email_verified: true, name: "Ada" };

test("signed values verify, expire, and reject tampering or a wrong secret", async () => {
  const token = await signValue({ email: "a@b.co" }, SECRET, 60, now);
  assert.equal((await verifyValue<{ email: string }>(token, SECRET, now + 1000))?.email, "a@b.co");
  assert.equal(await verifyValue(token, SECRET, now + 61_000), null, "expired");
  assert.equal(await verifyValue(token, "another-secret-value-123", now), null, "wrong secret");
  const [p, s] = token.split(".");
  const forged = Buffer.from(JSON.stringify({ email: "admin@evil.co", exp: now / 1000 + 999 })).toString("base64url");
  assert.equal(await verifyValue(`${forged}.${s}`, SECRET, now), null, "forged payload");
  assert.equal(await verifyValue(`${p}.${s}.x`, SECRET, now), null);
  assert.equal(await verifyValue(undefined, SECRET, now), null);
  assert.equal(await verifyValue("garbage", SECRET, now), null);
});

test("ID token claims: issuer, audience, nonce, expiry and verified email are all required", () => {
  const ok = { clientId: "cid", nonce: "n1" };
  assert.deepEqual(validateIdToken(idToken(good), ok, now), { email: "a@b.co", name: "Ada" });
  assert.ok(validateIdToken(idToken({ ...good, iss: "accounts.google.com" }), ok, now));
  for (const bad of [{ iss: "https://evil.example" }, { aud: "other" }, { nonce: "x" }, { exp: now / 1000 - 1 }, { email_verified: false }, { email: undefined }]) {
    assert.equal(validateIdToken(idToken({ ...good, ...bad }), ok, now), null, JSON.stringify(bad));
  }
  assert.equal(validateIdToken("not.a.jwt", ok, now), null);
  assert.equal(validateIdToken("abc", ok, now), null);
});

test("safeNext only allows same-site paths", () => {
  assert.equal(safeNext("/guides/slack"), "/guides/slack");
  for (const bad of ["//evil.com", "/\\evil.com", "https://evil.com", "javascript:alert(1)", "", null, undefined]) assert.equal(safeNext(bad), "/", String(bad));
});

test("PKCE challenge matches the RFC 7636 example", async () => {
  assert.equal(await pkceChallenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"), "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM");
});

test("sign-in is unavailable without full configuration and never yields a session without a valid cookie", async () => {
  for (const k of ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "AUTH_SECRET"]) delete process.env[k];
  assert.deepEqual(googleSignInStatus(), { available: false, reason: "not-configured" });
  process.env.GOOGLE_CLIENT_ID = "cid"; process.env.GOOGLE_CLIENT_SECRET = "cs";
  assert.equal(googleSignInStatus().available, false, "needs AUTH_SECRET too");
  process.env.AUTH_SECRET = SECRET;
  assert.deepEqual(googleSignInStatus(), { available: true, reason: "ok" });

  const cookie = (v: string) => new Request("https://x.test", { headers: { cookie: `ap_session=${v}` } });
  assert.equal(await getSession(new Request("https://x.test")), null);
  assert.equal(await getSession(cookie("forged.value")), null);
  const valid = await signValue({ email: "a@b.co", name: "Ada" }, SECRET, 60);
  assert.deepEqual(await getSession(cookie(valid)), { email: "a@b.co", name: "Ada" });
  const wrong = await signValue({ email: "a@b.co" }, "different-secret-value-12", 60);
  assert.equal(await getSession(cookie(wrong)), null);
  for (const k of ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "AUTH_SECRET"]) delete process.env[k];
});
