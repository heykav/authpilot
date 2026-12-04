import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GuideView from "@/components/guide-view";
import { guideBySlug, guides } from "@/lib/guides";
import { relatedTo, toCard } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => guides.map((g) => ({ slug: g.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = guideBySlug((await params).slug);
  if (!guide) return {};
  const title = `${guide.name} OAuth setup guide — AuthPilot`;
  const url = `/guides/${guide.slug}`;
  return {
    title,
    description: guide.summary,
    alternates: { canonical: url },
    openGraph: { type: "article", siteName: "AuthPilot", title, description: guide.summary, url },
    twitter: { card: "summary_large_image", title, description: guide.summary },
  };
}

export default async function GuidePage({ params }: Props) {
  const guide = guideBySlug((await params).slug);
  if (!guide) notFound();
  return <GuideView guide={guide} related={relatedTo(guides.map(toCard), guide.slug, guide.category)} />;
}
