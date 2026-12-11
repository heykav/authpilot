// Re-fetches every provider auth page AuthPilot relies on and flags guides that need a person's review.
// - "quote missing": a sentence quoted in lib/key-facts.ts or a blocker source is no longer on its page (high priority).
// - "page changed": the readable text of a page differs from the last snapshot in docs/doc-snapshots.json.
// - "fetch failed": the page did not load (HTTP error, timeout); often temporary, sometimes a moved page.
// Run: node --experimental-strip-types scripts/recheck-docs.ts [--update] [--report path.md]
// --update rewrites docs/doc-snapshots.json. Exit code is 0 even when changes are found; read the report.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { guides } from "../lib/guides.ts";
import { sourceChecks } from "../lib/source-checks.ts";

const SNAP = "docs/doc-snapshots.json";
type Snap = Record<string, { hash: string; checked: string }>;

const decode = (s: string) =>
  s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&rsquo;|&lsquo;/g, "’").replace(/&ldquo;|&rdquo;/g, "\"").replace(/&mdash;/g, "—").replace(/&ndash;/g, "–").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
// Full readable text (scripts and styles removed): used to look for quotes.
export const fullText = (html: string) => decode(html.replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
// Main text without navigation chrome: used for the change hash, so menus and footers do not cause noise.
export const pageText = (html: string) => fullText(html.replace(/<(nav|header|footer)\b[\s\S]*?<\/\1>/gi, " "));
// Quotes compare on letters and digits only, so inline tags, curly quotes and spacing around punctuation never cause a false alarm.
export const fold = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

type Need = { url: string; slugs: Set<string>; quotes: { slug: string; quote: string }[] };
export function collect(): Map<string, Need> {
  const m = new Map<string, Need>();
  const need = (url: string) => m.get(url) ?? (m.set(url, { url, slugs: new Set(), quotes: [] }), m.get(url)!);
  for (const g of guides) {
    for (const e of g.evidence ?? []) if (e.url && sourceChecks[e.url] === "verified") need(e.url).slugs.add(g.slug);
    for (const f of g.facts ?? []) { const n = need(f.url); n.slugs.add(g.slug); n.quotes.push({ slug: g.slug, quote: f.quote }); }
    for (const b of g.blockers ?? []) if (b.source?.url && b.source.quote) { const n = need(b.source.url); n.slugs.add(g.slug); n.quotes.push({ slug: g.slug, quote: b.source.quote }); }
  }
  return m;
}

async function fetchText(url: string): Promise<{ ok: true; text: string; full: string } | { ok: false; reason: string }> {
  try {
    const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(25000), headers: { "user-agent": "AuthPilot-doc-recheck/1.0 (+https://github.com/heykav/authpilot)", accept: "text/html,text/plain;q=0.9,*/*;q=0.5" } });
    if (!res.ok) return { ok: false, reason: `HTTP ${res.status}` };
    const html = await res.text();
    return { ok: true, text: pageText(html), full: fullText(html) };
  } catch (e) {
    return { ok: false, reason: e instanceof Error ? e.message : String(e) };
  }
}

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  const old: Snap = existsSync(SNAP) ? JSON.parse(readFileSync(SNAP, "utf8")) : {};
  const next: Snap = {};
  const needs = [...collect().values()];
  const missing: string[] = [], changed: string[] = [], failed: string[] = [];
  for (let i = 0; i < needs.length; i += 6) {
    await Promise.all(needs.slice(i, i + 6).map(async (n) => {
      const slugs = [...n.slugs].sort().join(", ");
      const r = await fetchText(n.url);
      if (!r.ok) { failed.push(`- ${slugs}: ${n.url} (${r.reason})`); if (old[n.url]) next[n.url] = old[n.url]; return; }
      const hash = createHash("sha256").update(r.text).digest("hex").slice(0, 16);
      next[n.url] = { hash, checked: today };
      if (old[n.url] && old[n.url].hash !== hash) changed.push(`- ${slugs}: ${n.url}`);
      const body = fold(r.full);
      for (const q of n.quotes) if (!body.includes(fold(q.quote))) missing.push(`- **${q.slug}**: “${q.quote}” no longer found on ${n.url}`);
    }));
  }
  const baseline = Object.keys(old).length === 0;
  const lines = [
    `# Provider docs re-check, ${today}`,
    ``,
    `Checked ${needs.length} official pages. ${missing.length} quotes missing, ${baseline ? "no earlier snapshot (this run sets the baseline)" : `${changed.length} pages changed`}, ${failed.length} pages failed to load.`,
    ``,
    `Nothing here is a confirmed change in a provider's rules. A person should open each page, compare it with the guide, and update or retire the quote.`,
    ``,
    `## Quotes no longer on their page (review first)`, missing.length ? missing.sort().join("\n") : "None.",
    ``,
    `## Pages whose text changed since the last snapshot`, baseline ? "Baseline run: nothing to compare yet." : changed.length ? changed.sort().join("\n") : "None.",
    ``,
    `## Pages that failed to load`, failed.length ? failed.sort().join("\n") : "None.",
  ];
  const report = lines.join("\n") + "\n";
  const at = process.argv.indexOf("--report");
  if (at > 0) writeFileSync(process.argv[at + 1], report); else console.log(report);
  if (process.argv.includes("--update")) writeFileSync(SNAP, JSON.stringify(Object.fromEntries(Object.entries(next).sort()), null, 1) + "\n");
  const summary = { missing: missing.length, changed: changed.length, failed: failed.length, baseline };
  if (process.env.GITHUB_OUTPUT) writeFileSync(process.env.GITHUB_OUTPUT, Object.entries(summary).map(([k, v]) => `${k}=${v}`).join("\n") + "\n", { flag: "a" });
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
