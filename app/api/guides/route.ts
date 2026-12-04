import { guides } from "@/lib/guides";
import { SITE } from "@/lib/markdown";

export const dynamic = "force-static";

/** Index of every guide, for agents and scripts. Full detail lives at /api/guides/<slug>. */
export function GET() {
  return Response.json(
    {
      count: guides.length,
      liveCheck: { method: "POST", url: `${SITE}/api/research`, body: { target: "app name or website" } },
      guides: guides.map((g) => ({
        slug: g.slug, name: g.name, category: g.category, tier: g.tier, authType: g.authType,
        difficulty: g.difficulty, effort: g.effort, wait: g.wait, fieldTested: Boolean(g.fieldTest),
        url: `${SITE}/guides/${g.slug}`, json: `${SITE}/api/guides/${g.slug}`, markdown: `${SITE}/api/guides/${g.slug}/markdown`,
      })),
    },
    { headers: { "access-control-allow-origin": "*" } },
  );
}
