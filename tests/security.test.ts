// Security regressions: open redirects, SSRF via hostnames and redirect chains, oversized pages.
import test from "node:test";
import assert from "node:assert/strict";
import { safeNext } from "../lib/auth.ts";
import { investigate, normalizeTarget, ResearchError } from "../lib/research.ts";

const ORIGIN = "https://authpilot.krishnaanubhav.com";

test("safeNext never lets the post-login redirect leave the site", () => {
  const attacks = ["//evil.com", "/\\evil.com", "/\t/evil.com", "/\n/evil.com", "/\r/evil.com", "/ /evil.com", "https://evil.com", "javascript:alert(1)", "\t//evil.com", `/${"a".repeat(600)}`, "", null, undefined];
  for (const a of attacks) {
    const next = safeNext(a);
    assert.equal(new URL(next, ORIGIN).origin, ORIGIN, JSON.stringify(a));
  }
  assert.equal(safeNext("/guides/google?x=1"), "/guides/google?x=1");
});

test("private, loopback and internal hosts are refused, however they are spelled", () => {
  for (const bad of ["http://localhost", "http://localhost.", "http://app.localhost", "http://127.1", "http://0x7f.1", "http://2130706433", "http://[::1]", "http://[::ffff:127.0.0.1]", "http://169.254.169.254/latest/meta-data", "http://10.0.0.1", "http://db.internal", "http://printer.local", "http://intranet", "ftp://example.com", "http://user:pw@example.com", "http://example.com:22"]) {
    assert.throws(() => normalizeTarget(bad), ResearchError, bad);
  }
});

const redirecting = (chain: Record<string, { status: number; location?: string; body?: string }>) => async (url: string) => {
  const u = new URL(url);
  const hop = chain[`${u.hostname}${u.pathname}`] ?? { status: 404 };
  const headers: Record<string, string> = { "content-type": "text/html" };
  if (hop.location) headers.location = hop.location;
  const res = new Response(hop.body ?? "", { status: hop.status, headers });
  return Object.defineProperty(res, "url", { value: url });
};

test("a redirect to a private address mid-chain is not followed", async () => {
  const seen: string[] = [];
  const base = redirecting({
    "evil.example/": { status: 302, location: "http://169.254.169.254/latest/meta-data" },
  });
  const fetcher = async (url: string) => { seen.push(url); return base(url); };
  await assert.rejects(() => investigate("https://evil.example", { fetcher, ai: null }), ResearchError);
  assert.ok(!seen.some((u) => u.includes("169.254")), "metadata address was never requested");
});

test("redirect loops stop", async () => {
  let calls = 0;
  const base = redirecting({ "loop.example/": { status: 302, location: "https://loop.example/" } });
  const fetcher = async (url: string) => { calls++; return base(url); };
  await assert.rejects(() => investigate("https://loop.example", { fetcher, ai: null }), ResearchError);
  assert.ok(calls <= 6 * 6, `bounded number of requests (${calls})`);
});

test("public redirects are followed and the final page is used", async () => {
  const fetcher = redirecting({
    "acme.com/": { status: 301, location: "https://www.acme.com/" },
    "www.acme.com/": { status: 200, body: "<title>Acme</title><p>Acme supports OAuth 2.0. Create an app to get a client id.</p>" },
  });
  const r = await investigate("https://acme.com", { fetcher, ai: null });
  assert.equal(r.name, "Acme");
  assert.notEqual(r.difficulty.value, "Unknown");
});

test("huge pages are read only up to the size cap", async () => {
  let pulled = 0;
  const chunk = new TextEncoder().encode(`<p>${"OAuth 2.0 client id. ".repeat(500)}</p>`);
  const fetcher = async (url: string) => {
    const stream = new ReadableStream<Uint8Array>({ pull(c) { pulled += chunk.byteLength; if (pulled > 50_000_000) c.close(); else c.enqueue(chunk); } });
    return Object.defineProperty(new Response(stream, { status: 200, headers: { "content-type": "text/html" } }), "url", { value: url });
  };
  const r = await investigate("https://big.example", { fetcher, ai: null });
  assert.ok(r);
  assert.ok(pulled < 5_000_000, `stopped early (${pulled} bytes per page stream)`);
});

test("page text cannot inject markup into the report", async () => {
  const fetcher = redirecting({ "acme.com/": { status: 200, body: `<title>&lt;img src=x onerror=alert(1)&gt; | Acme</title><p>Acme supports OAuth 2.0. You must create an app to get a client id &lt;script&gt;alert(1)&lt;/script&gt; for each workspace.</p>` } });
  const r = await investigate("https://acme.com", { fetcher, ai: null });
  for (const s of r.sources) assert.match(s.url, /^https?:\/\//);
  for (const t of r.trace) if (t.url) assert.match(t.url, /^https?:\/\//);
  assert.equal(r.name, "Acme");
});
