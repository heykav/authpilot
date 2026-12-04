import AuthPilot from "@/components/authpilot";
import { guides } from "@/lib/guides";
import { toCard } from "@/lib/catalog";

// Static: prerendered at build time and served from Cloudflare's asset store, so the home page costs no Worker CPU.
// Old shared links (/?investigate=<target>) are handled in the browser, which opens the library guide for known apps.
export const dynamic = "force-static";

export default function Home() {
  const concise = guides.filter((g) => g.tier === "concise").flatMap((g) => g.blockers);
  return <AuthPilot cards={guides.map(toCard)} quoted={{ sourced: concise.filter((b) => b.source).length, total: concise.length }} />;
}
