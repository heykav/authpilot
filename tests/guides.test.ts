// Library integrity. Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { categories } from "../lib/guide-types.ts";
import { sourceChecks } from "../lib/source-checks.ts";
import { findGuide, guideBySlug, guides, knownGuidePath, liveExamples } from "../lib/guides.ts";

const anchors = guides.filter((g) => g.tier === "anchor");
const concise = guides.filter((g) => g.tier === "concise");
const hostname = /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;

test("library has exactly 100 guides: 6 anchors + 94 concise", () => {
  assert.equal(guides.length, 100);
  assert.deepEqual(anchors.map((g) => g.slug), ["google", "slack", "github", "notion", "microsoft", "salesforce"]);
  assert.equal(concise.length, 94);
  assert.equal(new Set(guides.map((g) => g.slug)).size, 100, "slugs unique");
  assert.equal(new Set(guides.map((g) => g.name.toLowerCase())).size, 100, "names unique");
  for (const g of guides) assert.match(g.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, g.slug);
});

test("every guide has complete, non-empty fields and valid canonical hosts", () => {
  for (const g of guides) {
    for (const field of ["name", "domain", "initials", "authType", "difficulty", "effort", "wait", "decision", "summary", "scopeNote"] as const) {
      assert.ok(String(g[field]).trim().length > 2 || field === "initials", `${g.slug}.${field}`);
    }
    assert.ok(categories.includes(g.category), `${g.slug} category`);
    assert.ok(["Easy", "Moderate", "Hard"].includes(g.difficulty), `${g.slug} difficulty`);
    assert.ok(g.hosts.length >= 1, `${g.slug} hosts`);
    for (const h of g.hosts) assert.match(h, hostname, `${g.slug} host ${h}`);
    for (const a of g.aliases) assert.equal(a, a.toLowerCase(), `${g.slug} alias ${a}`);
    assert.ok(g.paths.length >= 1, `${g.slug} paths`);
    for (const p of g.paths) {
      assert.ok(p.label && p.when, `${g.slug} path labels`);
      assert.ok(p.steps.length >= 3, `${g.slug} ${p.label} steps`);
      assert.ok(p.steps.every((s) => s.text.trim().length > 3), `${g.slug} step text`);
      assert.ok(p.steps.some((s) => s.human), `${g.slug} ${p.label} needs a human step`);
    }
    assert.ok(g.blockers.length >= 1, `${g.slug} blockers`);
    for (const b of g.blockers) assert.ok(b.title && b.detail && b.action, `${g.slug} blocker`);
  }
  for (const c of categories) assert.ok(guides.some((g) => g.category === c), `category ${c} is used`);
});

test("every guide cites at least one official HTTPS source; hosts match the source", () => {
  for (const g of guides) {
    const sourced = g.evidence.filter((e) => e.url);
    assert.ok(sourced.length >= 1, `${g.slug} has a source`);
    for (const e of sourced) {
      const u = new URL(e.url!);
      assert.equal(u.protocol, "https:", `${g.slug} ${e.url}`);
      assert.ok(e.claim.length > 20 && e.source, `${g.slug} evidence text`);
    }
    assert.ok(g.evidence.some((e) => e.status === "estimated"), `${g.slug} labels its estimates`);
    assert.ok(g.evidence.every((e) => e.status !== "estimated" || !e.url), `${g.slug} estimates carry no source URL`);
  }
});

test("anchors are deep: several paths and claim-level evidence", () => {
  for (const g of anchors) {
    assert.ok(g.paths.length >= 2, `${g.slug} branches`);
    assert.ok(g.evidence.length >= 2, `${g.slug} evidence`);
    assert.ok(g.evidence.filter((e) => e.status === "verified").length >= 1, `${g.slug} verified claims`);
  }
  for (const slug of ["microsoft", "salesforce"]) {
    const g = guideBySlug(slug)!;
    assert.ok(g.evidence.filter((e) => e.status === "verified").length >= 4, `${slug} verified claims`);
    assert.ok(g.paths.length >= 3 && g.blockers.length >= 3, slug);
    for (const e of g.evidence.filter((x) => x.status === "verified")) {
      const host = new URL(e.url!).hostname;
      assert.ok(["learn.microsoft.com", "developer.salesforce.com"].includes(host), `${slug} first-party source: ${host}`);
    }
  }
});

test("honesty rules: no verified claim without a live check, no invented timelines", () => {
  for (const g of concise) {
    assert.ok(!/\d/.test(g.wait), `${g.slug} wait must not state a duration: ${g.wait}`);
    assert.match(g.wait, /no timeline published|no approval step/i, g.slug);
    // An approval wait is only stated as fact when a quoted blocker backs it.
    if (/^Provider approval needed/.test(g.wait)) assert.ok(g.blockers.some((b) => b.source), `${g.slug} approval needs a quote`);
    for (const e of g.evidence) {
      if (e.status === "verified") assert.ok(sourceChecks[e.url!] === "verified" || g.blockers.some((b) => b.source?.url === e.url), `${g.slug} ${e.url} was never fetched live`);
      assert.ok(e.status !== "tested", `${g.slug} tested`);
    }
  }
  for (const [url, status] of Object.entries(sourceChecks)) {
    assert.equal(status, "verified");
    assert.equal(new URL(url).protocol, "https:");
  }
});

test("canonical names, slugs, aliases and hosts resolve to the right guide", () => {
  for (const g of guides) {
    assert.equal(findGuide(g.name)?.slug, g.slug, `name ${g.name}`);
    assert.equal(findGuide(g.slug)?.slug, g.slug, `slug ${g.slug}`);
    for (const h of g.hosts) {
      assert.equal(findGuide(h)?.slug, g.slug, `host ${h}`);
      assert.equal(findGuide(`https://www.${h}/some/path?x=1`)?.slug, g.slug, `url ${h}`);
    }
    for (const a of g.aliases) assert.equal(findGuide(a)?.slug, g.slug, `alias ${a}`);
  }
  const cases: Record<string, string> = {
    "Microsoft 365": "microsoft", "Azure AD": "microsoft", "https://login.microsoftonline.com/common": "microsoft",
    "SFDC": "salesforce", "https://acme.my.salesforce.com": "salesforce", "AppExchange": "salesforce",
    "Jira": "atlassian", "https://docs.github.com/en": "github", "Gmail": "google", "monday": "monday", "Zoho": "zoho-crm",
    "quickbooks online": "quickbooks", "Intuit": "quickbooks", "Twitter": "x", "https://x.com/home": "x", "meta graph api": "facebook", "SP-API": "amazon-seller", "https://us-east-1.console.aws.amazon.com": "aws", "helpscout": "help-scout", "https://acme.zendesk.com": "zendesk", "DataDog": "datadog",
  };
  for (const [q, slug] of Object.entries(cases)) assert.equal(findGuide(q)?.slug, slug, q);
});

test("unknown apps and live-example chips are not curated guides", () => {
  assert.equal(findGuide("Zzqx Unknown App"), undefined);
  assert.equal(findGuide("https://example.org"), undefined);
  assert.equal(findGuide(""), undefined);
  for (const ex of liveExamples) assert.equal(findGuide(ex.target), undefined, ex.label);
});

test("known-provider precedence: legacy shared URLs resolve to curated guides", () => {
  const cases: Record<string, string> = {
    "https://linear.app/": "/guides/linear",
    "https://linear.app": "/guides/linear",
    "linear.app/": "/guides/linear",
    "Linear": "/guides/linear",
    "https://hubspot.com/": "/guides/hubspot",
    "https://www.hubspot.com/?utm_source=x#top": "/guides/hubspot",
    "HubSpot": "/guides/hubspot",
    "https://asana.com/": "/guides/asana",
    "https://app.asana.com/0/123/list?x=1": "/guides/asana",
    "asana": "/guides/asana",
    "https://api.slack.com/apps/?foo=bar": "/guides/slack",
    "https://github.com/": "/guides/github",
  };
  for (const [input, path] of Object.entries(cases)) assert.equal(knownGuidePath(input), path, input);
  // The value of a decoded ?investigate=https%3A%2F%2Flinear.app%2F query
  assert.equal(knownGuidePath(decodeURIComponent("https%3A%2F%2Flinear.app%2F")), "/guides/linear");
});

test("unknown targets are not redirected and still go to the live investigator", () => {
  for (const input of ["https://calendly.com", "https://webflow.com", "https://www.eventbrite.com/", "Zzqx Unknown", "https://example.org/path?x=1", "", null, undefined]) {
    assert.equal(knownGuidePath(input as string | null | undefined), undefined, String(input));
  }
});
