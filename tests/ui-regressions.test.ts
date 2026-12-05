// Source-level regression checks for reviewer-visible bugs that are awkward to test in a browser.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("mutually exclusive choices use radio semantics, not toggle buttons", () => {
  const guide = read("components/guide-view.tsx");
  assert.match(guide, /role="radiogroup"[^>]*aria-label="Situation"/);
  assert.match(guide, /role="radio" aria-checked=\{i === path\}/);
  const lib = read("components/provider-library.tsx");
  assert.match(lib, /role="radiogroup" aria-label="Filter by category"/);
  assert.doesNotMatch(lib, /aria-pressed/);
  assert.match(read("app/globals.css"), /\.chip\[aria-checked="true"\]/);
});

test("first paint shows real numbers: no count-up from zero, no blur keyframe, stats not scroll-gated", () => {
  assert.doesNotMatch(read("components/motion.tsx"), /setValue\(0\)/);
  assert.doesNotMatch(read("app/globals.css"), /@keyframes rise[^}]*blur/);
  assert.doesNotMatch(read("components/authpilot.tsx"), /className="strip reveal"/);
});

test("old ?investigate= links hide the static home until the browser has redirected or started the check", () => {
  assert.match(read("app/layout.tsx"), /investigate\|signin/);
  assert.match(read("app/globals.css"), /\.legacy \.hero, \.legacy \.page \{ visibility: hidden/);
  assert.match(read("components/authpilot.tsx"), /classList\.remove\("legacy"\)/);
  const page = read("app/page.tsx");
  assert.match(page, /force-static/);
  assert.doesNotMatch(page, /searchParams|redirect\(/);
});

test("the numbered list has one source of numbers (CSS counter) and no native marker", () => {
  const css = read("app/globals.css");
  assert.match(css, /\.steps li::before \{ content: counter\(s\)/);
  assert.match(css, /\.steps li::marker \{ content: ""/);
  const report = read("components/report-view.tsx");
  assert.doesNotMatch(report, /<ol className="steps">\{report\.next\.map\(\(s, i\)/);
});

test("no stale anonymous-quota wording anywhere a reader can see it", () => {
  const stale = /30 live checks|30 a day|one free live check|free live checks a day|daily allowance|per network.*(?:30|one live)/i;
  for (const f of ["README.md", "SUBMISSION.md", "docs/DECISIONS.md", "app/llms.txt/route.ts", "components/sign-in-dialog.tsx", "app/privacy/page.tsx", "app/terms/page.tsx", "app/evidence/page.tsx", "app/for-composio/page.tsx"]) {
    assert.doesNotMatch(read(f), stale, f);
  }
  for (const f of readdirSync(new URL("../lib", import.meta.url))) assert.notEqual(f, "quota.ts");
});

test("the live result states its limits and does not promise that every claim is sourced", () => {
  assert.match(read("components/report-view.tsx"), /Researched guidance, not a guarantee/);
  assert.doesNotMatch(read("components/authpilot.tsx"), /Every claim you’ll see links/);
});

test("signed-out visitors are told up front that live checks need sign-in", () => {
  assert.match(read("components/authpilot.tsx"), /Live checks of other apps need a free Google sign-in/);
});
