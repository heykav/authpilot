import test from "node:test";
import assert from "node:assert/strict";
import { shouldGate } from "../lib/gate.ts";

const base = { shared: false, authenticated: false, googleAvailable: true, used: "slack", value: "https://calendly.com" };

test("gate applies only to a second, different check when sign-in works", () => {
  assert.equal(shouldGate(base), true);
  assert.equal(shouldGate({ ...base, used: null }), false, "first check is free");
  assert.equal(shouldGate({ ...base, value: "SLACK" }), false, "same target is not new");
  assert.equal(shouldGate({ ...base, shared: true }), false, "shared links never gate");
  assert.equal(shouldGate({ ...base, authenticated: true }), false);
});

test("no dead end: without a working Google sign-in nothing is gated", () => {
  assert.equal(shouldGate({ ...base, googleAvailable: false }), false);
});
