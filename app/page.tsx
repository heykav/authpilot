import { redirect } from "next/navigation";
import AuthPilot from "@/components/authpilot";
import { knownGuidePath } from "@/lib/guides";

// Legacy shared links look like /?investigate=<url>. Known providers are redirected on the server, before any
// client bundle (old or new) can start a live check. Unknown targets render the app, which runs the investigator.
export default async function Home({ searchParams }: { searchParams: Promise<{ investigate?: string | string[] }> }) {
  const raw = (await searchParams).investigate;
  const path = knownGuidePath(Array.isArray(raw) ? raw[0] : raw);
  if (path) redirect(path);
  return <AuthPilot />;
}
