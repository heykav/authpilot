import { redirect } from "next/navigation";
import AuthPilot from "@/components/authpilot";
import { guides, knownGuidePath } from "@/lib/guides";
import { toCard } from "@/lib/catalog";

// Legacy shared links look like /?investigate=<url>. Known providers are redirected on the server, before any
// client bundle (old or new) can start a live check. Unknown targets render the app, which runs the investigator.
export default async function Home({ searchParams }: { searchParams: Promise<{ investigate?: string | string[] }> }) {
  const raw = (await searchParams).investigate;
  const path = knownGuidePath(Array.isArray(raw) ? raw[0] : raw);
  if (path) redirect(path);
  const concise = guides.filter((g) => g.tier === "concise").flatMap((g) => g.blockers);
  return <AuthPilot cards={guides.map(toCard)} quoted={{ sourced: concise.filter((b) => b.source).length, total: concise.length }} />;
}
