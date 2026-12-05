import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getSession } from "@/lib/auth";
import { investigate, ResearchError, type AiRunner } from "@/lib/research";
import { guides } from "@/lib/guides";
import { resolveQuery } from "@/lib/catalog";
import { portalFor } from "@/lib/portals";
import { SITE } from "@/lib/markdown";
import { composioShort } from "@/lib/composio-catalog";
import { takeCheck, type QuotaDb } from "@/lib/quota";

const Input = z.object({ target: z.string().trim().min(2).max(300), live: z.boolean().optional() });
type AiBinding = { run: (model: string, input: Record<string, unknown>) => Promise<unknown> };
type RateLimiter = { limit: (opts: { key: string }) => Promise<{ success: boolean }> };
const MAX_BODY = 2048;

// Protections fail closed in production: a missing binding or a failing check blocks the request rather than
// waving it through. Locally (`next dev`) the bindings don't exist and nothing is limited.
const PRODUCTION = process.env.NODE_ENV === "production";
type Env = { RESEARCH_LIMITER?: RateLimiter; QUOTA_DB?: QuotaDb; AI?: AiBinding };
const cfEnv = (): Env => { try { return (getCloudflareContext() as unknown as { env: Env }).env; } catch { return {}; } };
const clientIp = (request: NextRequest) => request.headers.get("cf-connecting-ip") ?? "unknown";

/** Short-burst limit (about 10 a minute per IP, approximate: Cloudflare counts per location). */
async function allowed(request: NextRequest): Promise<boolean> {
  const limiter = cfEnv().RESEARCH_LIMITER;
  if (!limiter) return !PRODUCTION;
  try { return (await limiter.limit({ key: clientIp(request) })).success; } catch { return !PRODUCTION; }
}

// Workers AI free allocation. Absent locally and in plain `next dev`: the deterministic scan is used instead.
function workersAi(): AiRunner | null {
  try {
    const binding = cfEnv().AI;
    if (!binding) return null;
    return async ({ system, user, schema }) => {
      const result = (await binding.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
        messages: [{ role: "system", content: system }, { role: "user", content: user }],
        response_format: { type: "json_schema", json_schema: { name: "authpilot_check", strict: true, schema } },
        max_tokens: 400,
        temperature: 0,
      })) as { response?: unknown };
      return result.response;
    };
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  const headers = { "cache-control": "no-store" };
  const session = await getSession(request);
  if (!(await allowed(request))) return NextResponse.json({ error: "Too many checks in a short time. Please wait a minute and try again." }, { status: 429, headers: { ...headers, "retry-after": "60" } });
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return NextResponse.json({ error: "Request too large." }, { status: 413, headers });
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return NextResponse.json({ error: "Request too large." }, { status: 413, headers });
    let body: unknown = null;
    try { body = JSON.parse(raw); } catch { body = null; }
    const parsed = Input.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Enter an app name or a website address." }, { status: 400, headers });

    // The library comes first: a known app returns its reviewed guide, and costs no live check. A name that means
    // several apps ("Meta") or looks like a typo ("Slak") is answered with choices instead of a literal guess.
    const resolved = portalFor(parsed.data.target) ? ({ kind: "none" } as const) : resolveQuery(guides, parsed.data.target);
    const option = (g: (typeof guides)[number]) => ({ slug: g.slug, name: g.name, url: `${SITE}/guides/${g.slug}` });
    if (resolved.kind === "choose") return NextResponse.json({ kind: "choose", query: parsed.data.target, options: resolved.options.map(option) }, { headers });
    if (resolved.kind === "typo" && !parsed.data.live) return NextResponse.json({ kind: "suggest", query: parsed.data.target, options: resolved.options.map(option), hint: "Send {\"live\": true} to check the name exactly as typed." }, { headers });
    const guide = resolved.kind === "guide" ? resolved.guide : undefined;
    if (guide) {
      return NextResponse.json({
        kind: "guide", slug: guide.slug, name: guide.name, url: `${SITE}/guides/${guide.slug}`, markdown: `${SITE}/api/guides/${guide.slug}/markdown`,
        summary: guide.summary, difficulty: guide.difficulty, effort: guide.effort, wait: guide.wait, composio: composioShort[guide.composio.kind],
      }, { headers });
    }

    // Daily cap, the only limit besides the burst limiter: one a day per network anonymously, 50 when signed in.
    // The counter is an atomic upsert, so parallel requests cannot overshoot it.
    const db = cfEnv().QUOTA_DB;
    if (db) {
      let quota: Awaited<ReturnType<typeof takeCheck>>;
      try { quota = await takeCheck(db, { who: session?.email ?? clientIp(request), signedIn: Boolean(session), salt: process.env.AUTH_SECRET ?? "authpilot" }); }
      catch { return NextResponse.json({ error: "Live checks are unavailable right now. Please try again shortly." }, { status: 503, headers }); }
      if (!quota.ok) {
        return session
          ? NextResponse.json({ error: `You’ve used today’s ${quota.limit} live checks. They reset at midnight UTC.` }, { status: 429, headers })
          : NextResponse.json({ error: "You’ve used today’s free live checks. Sign in with Google to run more.", signIn: true }, { status: 401, headers });
      }
    } else if (PRODUCTION) {
      return NextResponse.json({ error: "Live checks are unavailable right now. Please try again shortly." }, { status: 503, headers });
    }

    const report = await investigate(parsed.data.target, { ai: workersAi() });
    return NextResponse.json({ kind: "live", ...report }, { headers });
  } catch (error) {
    if (error instanceof ResearchError) return NextResponse.json({ error: error.message }, { status: 422, headers });
    return NextResponse.json({ error: "Something went wrong while checking that app. Please try again." }, { status: 500, headers });
  }
}
