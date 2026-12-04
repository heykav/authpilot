import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getSession } from "@/lib/auth";
import { investigate, ResearchError, type AiRunner } from "@/lib/research";

const Input = z.object({ target: z.string().trim().min(2).max(300) });
type AiBinding = { run: (model: string, input: Record<string, unknown>) => Promise<unknown> };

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
  // Hook for real per-account limits once Google sign-in exists. Today every caller is anonymous and the
  // "one free check" rule is enforced only in the browser (see README: soft limit, not abuse protection).
  await getSession(request);
  try {
    const parsed = Input.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Enter an app name or a website address." }, { status: 400, headers });
    const report = await investigate(parsed.data.target, { ai: workersAi() });
    return NextResponse.json(report, { headers });
  } catch (error) {
    if (error instanceof ResearchError) return NextResponse.json({ error: error.message }, { status: 422, headers });
    return NextResponse.json({ error: "Something went wrong while checking that app. Please try again." }, { status: 500, headers });
  }
}
