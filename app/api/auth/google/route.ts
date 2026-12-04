import { NextRequest, NextResponse } from "next/server";
import { OAUTH_COOKIE, OAUTH_TTL, authConfig, oauthState, safeNext } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  if (!authConfig()) return NextResponse.redirect(new URL("/?signin=unavailable", origin));
  const { url, cookie } = await oauthState(`${origin}/api/auth/callback`, safeNext(request.nextUrl.searchParams.get("next")));
  const res = NextResponse.redirect(url);
  res.cookies.set(OAUTH_COOKIE, cookie, { httpOnly: true, secure: true, sameSite: "lax", path: "/api/auth", maxAge: OAUTH_TTL });
  return res;
}
