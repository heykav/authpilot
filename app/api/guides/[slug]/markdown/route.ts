import { guideBySlug, guides } from "@/lib/guides";
import { guideToMarkdown } from "@/lib/markdown";

export const dynamicParams = false;
export const generateStaticParams = () => guides.map((g) => ({ slug: g.slug }));

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const guide = guideBySlug((await params).slug);
  if (!guide) return new Response("Not found\n", { status: 404 });
  return new Response(guideToMarkdown(guide), { headers: { "content-type": "text/markdown; charset=utf-8", "access-control-allow-origin": "*" } });
}
