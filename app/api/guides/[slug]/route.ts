import { guideBySlug, guides } from "@/lib/guides";
import { SITE } from "@/lib/markdown";

export const dynamicParams = false;
export const generateStaticParams = () => guides.map((g) => ({ slug: g.slug }));

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const guide = guideBySlug((await params).slug);
  if (!guide) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ ...guide, url: `${SITE}/guides/${guide.slug}`, markdown: `${SITE}/api/guides/${guide.slug}/markdown` }, { headers: { "access-control-allow-origin": "*" } });
}
