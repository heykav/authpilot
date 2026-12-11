import { guides } from "@/lib/guides";
import { SITE } from "@/lib/markdown";
import { COMPOSIO_CHECKED } from "@/lib/composio-catalog";

export const dynamic = "force-static";

/** Index of every guide, for agents and scripts. Full detail lives at /api/guides/<slug>. */
export function GET() {
  return Response.json(
    {
      count: guides.length,
      liveCheck: { method: "POST", url: `${SITE}/api/research`, body: { target: "app name or website" }, note: "Known apps return { kind: \"guide\" } with this library’s guide; others return { kind: \"live\" }. Live checks need a free Google sign-in (browser session); library guides never do." },
      composioCatalogChecked: COMPOSIO_CHECKED,
      guides: guides.map((g) => ({
        slug: g.slug, name: g.name, category: g.category, tier: g.tier, authType: g.authType,
        difficulty: g.difficulty, effort: g.effort, wait: g.wait, fieldTested: Boolean(g.fieldTest), composio: g.composio.kind,
        url: `${SITE}/guides/${g.slug}`, json: `${SITE}/api/guides/${g.slug}`, markdown: `${SITE}/api/guides/${g.slug}/markdown`,
      })),
    },
    { headers: { "access-control-allow-origin": "*" } },
  );
}
