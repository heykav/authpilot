import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const Input = z.object({ target: z.string().min(3).max(300) });
const oauthTerms = /oauth|openid|authorization|developer|api|integration/i;

function normalizeTarget(value: string) {
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  const url = new URL(candidate);
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("Only HTTP(S) websites can be investigated.");
  if (/^(localhost|127\.|0\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(url.hostname)) throw new Error("Private network targets are not allowed.");
  return url;
}

export async function POST(request: NextRequest) {
  try {
    const { target } = Input.parse(await request.json());
    const url = normalizeTarget(target);
    const started = Date.now();
    const response = await fetch(url, { redirect:"follow", headers:{"user-agent":"AuthPilot/0.1 evidence researcher"}, signal:AbortSignal.timeout(8000) });
    const contentType = response.headers.get("content-type") || "";
    if (!response.ok || !contentType.includes("text/html")) throw new Error(`The provider website returned ${response.status || "an unsupported response"}.`);
    const html = (await response.text()).slice(0, 500_000);
    const title = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim() || url.hostname;
    const links = [...html.matchAll(/href=["']([^"'#]+)["']/gi)]
      .map((match) => { try { return new URL(match[1], response.url).toString(); } catch { return null; } })
      .filter((link): link is string => Boolean(link && oauthTerms.test(link)))
      .filter((link, index, all) => all.indexOf(link) === index)
      .slice(0, 8);
    const text = html.replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/\s+/g," ");
    const signals = ["OAuth", "OpenID", "developer", "API", "authorization"].filter((term) => new RegExp(term,"i").test(text));
    return NextResponse.json({
      id: crypto.randomUUID(), target: url.toString(), finalUrl: response.url, title,
      investigatedAt: new Date().toISOString(), durationMs: Date.now() - started,
      status: links.length ? "evidence-found" : "needs-human-review", signals, links,
      claims: [
        {claim:`The public website was reachable and identified itself as “${title}”.`,source:response.url,status:"tested"},
        ...(links.length ? [{claim:`Found ${links.length} public link${links.length === 1 ? "" : "s"} whose URL suggests developer or authorization documentation.`,source:response.url,status:"tested"}] : []),
        {claim:"Approval requirements, exact scopes and review timelines remain unverified until the linked official documentation is reviewed.",source:response.url,status:"unverified"}
      ],
      next: links.length ? "Review the discovered official-looking pages, then turn verified claims into a scoped guide." : "Provide a direct developer-documentation URL or take over the provider console investigation."
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Investigation failed.";
    return NextResponse.json({error: message}, {status:400});
  }
}
