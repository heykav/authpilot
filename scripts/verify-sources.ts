// Fetches every official source linked from the concise guides and reports which ones load (HTTP 200, readable text)
// and actually discuss authorization. Only URLs that pass may be added to lib/source-checks.ts as "verified".
// Run: node --experimental-strip-types scripts/verify-sources.ts [--json]
import { conciseGuides } from "../lib/providers.ts";

const AUTH = /oauth|authori[sz]ation|access token|api key|api token|bot token|client credentials|personal access token/i;
const strip = (html: string) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

type Result = { slug: string; url: string; status: number | string; ok: boolean; reason: string };

async function check(slug: string, url: string): Promise<Result> {
  try {
    const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(20000), headers: { "user-agent": "AuthPilot-source-check/1.0", accept: "text/html,text/plain;q=0.9,*/*;q=0.5" } });
    const type = res.headers.get("content-type") ?? "";
    if (res.status !== 200) return { slug, url, status: res.status, ok: false, reason: `HTTP ${res.status}` };
    if (!/html|text|markdown/.test(type)) return { slug, url, status: 200, ok: false, reason: `content-type ${type}` };
    const text = strip(await res.text());
    if (text.length < 400) return { slug, url, status: 200, ok: false, reason: `too little text (${text.length} chars; likely rendered by JavaScript)` };
    if (!AUTH.test(text)) return { slug, url, status: 200, ok: false, reason: "page does not discuss authorization" };
    return { slug, url, status: 200, ok: true, reason: "ok" };
  } catch (e) {
    return { slug, url, status: "error", ok: false, reason: e instanceof Error ? e.message : String(e) };
  }
}

const jobs = conciseGuides.flatMap((g) => g.evidence.filter((e) => e.url).map((e) => [g.slug, e.url!] as const));
const results: Result[] = [];
for (let i = 0; i < jobs.length; i += 8) results.push(...(await Promise.all(jobs.slice(i, i + 8).map(([s, u]) => check(s, u)))));

if (process.argv.includes("--json")) console.log(JSON.stringify(results, null, 2));
else {
  for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.slug.padEnd(16)} ${String(r.status).padEnd(6)} ${r.ok ? "" : r.reason + "  "}${r.url}`);
  console.log(`\n${results.filter((r) => r.ok).length} of ${results.length} sources passed (${new Date().toISOString().slice(0, 10)}).`);
}
