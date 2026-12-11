import type { MetadataRoute } from "next";
import { guides } from "@/lib/guides";

const base = "https://authpilot.krishnaanubhav.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: base }, { url: `${base}/privacy` }, { url: `${base}/terms` }, { url: `${base}/evidence` }, { url: `${base}/for-composio` }, { url: `${base}/compare` }, ...guides.map((g) => ({ url: `${base}/guides/${g.slug}` }))];
}
