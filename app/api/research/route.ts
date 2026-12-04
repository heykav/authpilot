import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getSession } from "@/lib/auth";
import { investigate, ResearchError, type AiRunner } from "@/lib/research";

const Input = z.object({ target: z.string().trim().min(2).max(300) });
type AiBinding = { run: (model: string, input: Record<string, unknown>) => Promise<unknown> };
type RateLimiter = { limit: (opts: { key: string }) => Promise<{ success: boolean }> };
const MAX_BODY = 2048;

/** Cloudflare rate-limit binding, keyed by client IP. Absent locally, where nothing is limited. */
async function allowed(request: NextRequest): Promise<boolean> {
  try {
    const { env } = getCloudflareContext() as unknown as { env: { RESEARCH_LIMITER?: RateLimiter } };
    if (!env.RESEARCH_LIMITER) return true;
    const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
    return (await env.RESEARCH_LIMITER.limit({ key: ip })).success;
  } catch {
    return true;
  }
}

// Workers AI free allocation. Absent locally and in plain `next dev`: the deterministic scan is used instead.
function workersAi(): AiRunner | null {
  try {
    const { env } = getCloudflareContext() as unknown as { env: { AI?: AiBinding } };
    const binding = env.AI;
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
  // Abuse protection is the per-IP rate limit below. The "one free check, then sign in" rule is a soft, browser-side nudge.
  await getSession(request);
  if (!(await allowed(request))) return NextResponse.json({ error: "Too many checks in a short time. Please wait a minute and try again." }, { status: 429, headers: { ...headers, "retry-after": "60" } });
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return NextResponse.json({ error: "Request too large." }, { status: 413, headers });
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return NextResponse.json({ error: "Request too large." }, { status: 413, headers });
    let body: unknown = null;
    try { body = JSON.parse(raw); } catch { body = null; }
    const parsed = Input.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Enter an app name or a website address." }, { status: 400, headers });
    const report = await investigate(parsed.data.target, { ai: workersAi() });
    return NextResponse.json(report, { headers });
  } catch (error) {
    if (error instanceof ResearchError) return NextResponse.json({ error: error.message }, { status: 422, headers });
    return NextResponse.json({ error: "Something went wrong while checking that app. Please try again." }, { status: 500, headers });
  }
}
