import test from "node:test";
import assert from "node:assert/strict";
import { guides, guideBySlug } from "../lib/guides.ts";
import { guideToMarkdown, reportToMarkdown } from "../lib/markdown.ts";
import type { Report } from "../lib/research.ts";

test("every guide renders to Markdown with its paths, blockers and labelled sources", () => {
  for (const g of guides) {
    const md = guideToMarkdown(g);
    assert.match(md, new RegExp(`^# ${g.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} OAuth setup guide`), g.slug);
    for (const p of g.paths) assert.ok(md.includes(`### ${p.label}`), `${g.slug}: ${p.label}`);
    for (const e of g.evidence) assert.ok(md.includes(e.claim), `${g.slug}: evidence`);
    assert.ok(md.includes(`/guides/${g.slug}`));
  }
});

test("the Google guide carries a real field test with tested evidence", () => {
  const g = guideBySlug("google")!;
  assert.ok(g.fieldTest, "field test present");
  assert.ok(g.fieldTest!.humanDid.length >= 1, "names what a person had to do");
  assert.ok(g.fieldTest!.observations.some((o) => o.kind === "worked"));
  assert.ok(g.evidence.filter((e) => e.status === "tested").length >= 2);
  const md = guideToMarkdown(g);
  assert.match(md, /## Field test \(2026-12-05\)/);
  assert.match(md, /tested by AuthPilot/);
});

test("only field-tested guides claim tested evidence", () => {
  for (const g of guides) if (!g.fieldTest) assert.ok(g.evidence.every((e) => e.status !== "tested"), g.slug);
});

test("report Markdown keeps quotes, trace and a re-run link", () => {
  const r: Report = {
    name: "Acme", target: "https://acme.com/", guessedFromName: false, investigatedAt: "2026-12-05T00:00:00.000Z",
    found: "Acme supports OAuth.", difficulty: { value: "Easy", label: "estimate" }, effort: { value: "About 30–90 minutes", label: "estimate" },
    wait: { value: "None mentioned", label: "unknown" }, next: ["Open the docs"], agentDid: ["Opened acme.com"], youDo: ["Create the app"],
    sources: [{ label: "Acme OAuth", url: "https://acme.com/oauth", mentions: ["OAuth"] }],
    trace: [{ step: "Open acme.com", found: true, url: "https://acme.com/" }, { step: "Find a published review time", found: false }],
    nuances: [{ topic: "PKCE", quote: "Use PKCE for public clients.", url: "https://acme.com/oauth", blocker: false }], aiChecked: false,
  };
  const md = reportToMarkdown(r);
  assert.match(md, /“Use PKCE for public clients\.”/);
  assert.match(md, /❌ Find a published review time/);
  assert.match(md, /\?investigate=https%3A%2F%2Facme\.com%2F/);
});
