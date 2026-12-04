import { NextRequest, NextResponse } from "next/server";
import { OAUTH_COOKIE, SESSION_COOKIE, SESSION_TTL, completeSignIn } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  let result = null;
  try { result = await completeSignIn(request, `${origin}/api/auth/callback`); } catch { result = null; }
  const res = NextResponse.redirect(new URL(result ? result.next : "/?signin=failed", origin));
  res.cookies.set(OAUTH_COOKIE, "", { path: "/api/auth", maxAge: 0 });
  if (result) res.cookies.set(SESSION_COOKIE, result.session, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: SESSION_TTL });
  return res;
}
