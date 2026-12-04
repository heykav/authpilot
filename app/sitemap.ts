import type { MetadataRoute } from "next";
import { guides } from "@/lib/guides";

const base = "https://authpilot.krishnaanubhav.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: base }, ...guides.map((g) => ({ url: `${base}/guides/${g.slug}` }))];
}
