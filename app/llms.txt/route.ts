import { categories, guides } from "@/lib/guides";
import { SITE } from "@/lib/markdown";
import { composioShort } from "@/lib/composio-catalog";

export const dynamic = "force-static";

export function GET() {
  const lines = [
    "# AuthPilot",
    "",
    "> OAuth setup guides for AI-agent developers: how hard it is to get a provider OAuth app ready, the effort and any approval wait, the blockers, and which steps an agent can do versus a person. Every claim is labelled as tested, from an official source, an official link not machine-checked, or an estimate; concise-guide blockers either quote an official page or are marked as AuthPilot notes.",
    "",
    `- Live check of any app: POST ${SITE}/api/research with JSON {"target": "<app name or website>"}. Apps in this library return their guide ({"kind": "guide"}) instead of a live check. Ambiguous names return {"kind": "choose", "options": [...]}; likely typos return {"kind": "suggest", "options": [...]} — send {"target": "...", "live": true} to check the name live anyway. Live checks need a Google sign-in (free, no daily cap).`,
    `- Evidence, method and known misses: ${SITE}/evidence`,
    `- Machine-readable index: ${SITE}/api/guides`,
    `- OpenAPI description: ${SITE}/openapi.json`,
    "",
  ];
  for (const c of categories) {
    const inCat = guides.filter((g) => g.category === c);
    if (!inCat.length) continue;
    lines.push(`## ${c}`, "");
    for (const g of inCat) lines.push(`- [${g.name}](${SITE}/api/guides/${g.slug}/markdown): ${g.authType}; ${g.difficulty.toLowerCase()} difficulty; effort ${g.effort}; Composio: ${composioShort[g.composio.kind].toLowerCase()}${g.fieldTest ? "; field-tested" : ""}`);
    lines.push("");
  }
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
