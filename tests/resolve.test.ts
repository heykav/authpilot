import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { guides } from "../lib/guides.ts";
import { resolveQuery, editDistance, AMBIGUOUS } from "../lib/catalog.ts";
import { portalFor, portals } from "../lib/portals.ts";
import { normalizeTarget, findNuances, proseSentence } from "../lib/research.ts";
import { logos, logoFor } from "../lib/logos.ts";

const slugOf = (r: ReturnType<typeof resolveQuery<(typeof guides)[number]>>) =>
  r.kind === "guide" ? r.guide.slug : r.kind === "none" ? "none" : `${r.kind}:${r.options.map((g) => g.slug).join(",")}`;

test("ambiguous names ask which app instead of guessing", () => {
  assert.equal(slugOf(resolveQuery(guides, "Meta")), "choose:facebook,whatsapp");
  assert.equal(slugOf(resolveQuery(guides, "amazon")), "choose:amazon-seller,aws");
  for (const options of Object.values(AMBIGUOUS)) for (const s of options) assert.ok(guides.some((g) => g.slug === s), s);
});

test("typos suggest the guide; exact names and Teams open it", () => {
  assert.equal(slugOf(resolveQuery(guides, "slak")), "typo:slack");
  assert.equal(slugOf(resolveQuery(guides, "hubspt")), "typo:hubspot");
  assert.equal(slugOf(resolveQuery(guides, "Microsoft Teams")), "microsoft");
  assert.equal(slugOf(resolveQuery(guides, "Slack")), "slack");
  assert.equal(slugOf(resolveQuery(guides, "calendly")), "none");
  assert.equal(editDistance("slak", "slack"), 1);
  assert.equal(editDistance("teh", "the"), 1, "transposition counts once");
});

test("well-known apps outside the library start at their official docs, not a .com guess", () => {
  assert.equal(portalFor("YouTube")?.name, "YouTube");
  const t = normalizeTarget("youtube");
  assert.equal(t.guessedFromName, false);
  assert.equal(t.url.hostname, "developers.google.com");
  for (const p of Object.values(portals)) assert.match(p.docs, /^https:\/\//);
  assert.equal(slugOf(resolveQuery(guides, "spotify")), "spotify", "an exact name beats the shopify look-alike");
});

test("junk sentences never become quotes", () => {
  const tpl = "Each app goes through review. Your app review takes ${days} days to complete.";
  assert.equal(proseSentence(tpl, tpl.indexOf("review takes")), null, "unfilled template");
  const curly = "Every app is checked by us. App approval takes {{n}} business days for most apps.";
  assert.equal(proseSentence(curly, curly.indexOf("approval")), null);
  const fees = findNuances([{ url: "https://x.io/fees", title: "Fees", text: "The scope of fees and taxes depends on your country and the event you sell tickets for." }]);
  assert.equal(fees.some((n) => n.topic === "Scopes"), false, "‘scope of fees’ is not an OAuth scope");
});

test("every guide has a self-hosted official icon", () => {
    for (const g of guides) {
    const src = logoFor(g.slug);
    assert.ok(src, `${g.slug} has no logo`);
    assert.ok(existsSync(`public${src}`), `${src} missing`);
  }
  assert.equal(Object.keys(logos).length, guides.length);
});

test("key facts are full sentences from https pages of the provider", async () => {
  const { keyFacts } = await import("../lib/key-facts.ts");
  assert.equal(Object.keys(keyFacts).length, 15);
  for (const [slug, facts] of Object.entries(keyFacts)) {
    const g = guides.find((x) => x.slug === slug)!;
    assert.ok(g?.facts?.length, slug);
    for (const f of facts) {
      assert.match(f.url, /^https:\/\//);
      assert.match(f.quote, /[.!?]$/, `${slug}: ${f.quote}`);
      assert.doesNotMatch(f.quote, /\$\{|\{\{|<\w/);
    }
  }
});

test("abbreviations like e.g. do not cut a quote mid-sentence", () => {
  const t = "Intro text here. For public clients (e.g. desktop or mobile apps) you can use the authorization code with PKCE. Next.";
  assert.equal(proseSentence(t, t.indexOf("PKCE")), "For public clients (e.g. desktop or mobile apps) you can use the authorization code with PKCE.");
});

test("Spotify carries its real blockers, each quoted from Spotify's docs", () => {
  const g = guides.find((x) => x.slug === "spotify")!;
  assert.equal(g.difficulty, "Hard");
  assert.equal(g.composio.kind, "own-app");
  assert.match(g.wait, /approval/i);
  for (const t of ["Five-user development mode", "Premium required", "Extended quota review (organizations only)"]) assert.ok(g.blockers.find((b) => b.title === t)?.source, t);
});

test("a one-letter match to a different product is not suggested (Loom is not Zoom)", () => {
  assert.equal(resolveQuery(guides, "loom").kind, "none");
});

test("regression: the search box and the API agree on typos", async () => {
  const { suggestWithTypos, resolveQuery } = await import("../lib/catalog.ts");
  const { guides } = await import("../lib/guides.ts");
  for (const typo of ["spotfiy", "slak", "hubspt", "zom"]) {
    const ui = suggestWithTypos(guides, typo).matches.map((g) => g.slug);
    const r = resolveQuery(guides, typo);
    const api = r.kind === "typo" ? r.options.map((g) => g.slug) : r.kind === "guide" ? [r.guide.slug] : [];
    if (ui.length && api.length) assert.equal(ui[0], api[0], typo);
  }
  const s = suggestWithTypos(guides, "spotfiy");
  assert.equal(s.guessed, true);
  assert.equal(s.matches[0].slug, "spotify");
  assert.equal(suggestWithTypos(guides, "spotify").guessed, false);
});
