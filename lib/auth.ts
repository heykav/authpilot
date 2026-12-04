// Server-side auth seam. Google sign-in is NOT implemented: this repository has no Google OAuth client.
//
// To enable it later, do all of this on the server (never in the browser):
//   1. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and AUTH_SECRET as Worker secrets.
//   2. Add /api/auth/google (state + PKCE cookie → redirect) and /api/auth/callback (code exchange,
//      verify the ID token signature/audience/expiry, then set a signed, httpOnly session cookie).
//   3. Make `getSession` below validate that cookie, and flip SIGN_IN_IMPLEMENTED.
// Until then `getSession` always returns null, so nothing can mark a visitor as signed in.

export type Session = { email: string } | null;

const SIGN_IN_IMPLEMENTED = false;

export async function getSession(request: Request): Promise<Session> {
  void request;
  return null;
}

export function googleSignInStatus(): { available: boolean; reason: "ok" | "not-configured" | "not-implemented" } {
  const configured = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.AUTH_SECRET);
  if (!configured) return { available: false, reason: "not-configured" };
  if (!SIGN_IN_IMPLEMENTED) return { available: false, reason: "not-implemented" };
  return { available: true, reason: "ok" };
}
