import { NextRequest, NextResponse } from "next/server";
import { getSession, googleSignInStatus } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const session = await getSession(request);
  return NextResponse.json({ authenticated: Boolean(session), email: session?.email ?? null, google: googleSignInStatus() }, { headers: { "cache-control": "no-store" } });
}
