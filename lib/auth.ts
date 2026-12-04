// Server-side Google sign-in (OAuth 2.0 authorization code + PKCE). Web Crypto only; no dependencies.
//
// Enabled only when GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and AUTH_SECRET are all set (Worker secrets).
// Nothing in the browser can mark a visitor as signed in: the only source of truth is the signed, httpOnly session cookie
// that /api/auth/callback sets after Google returns a valid ID token for this client.
//
// ID-token note: the token is received directly from Google's token endpoint over TLS in exchange for our one-time code,
// so (per OpenID Connect Core §3.1.3.7) we validate its claims (iss, aud, exp, nonce, email_verified) instead of its signature.

export type Session = { email: string; name?: string } | null;
export const SESSION_COOKIE = "ap_session";
export const OAUTH_COOKIE = "ap_oauth";
export const SESSION_TTL = 60 * 60 * 24 * 30;
export const OAUTH_TTL = 60 * 10;

const enc = new TextEncoder();
const b64url = (bytes: ArrayBuffer | Uint8Array) => {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = "";
  for (const b of arr) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function hmacKey(secret: string) {
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

/** Returns `payload.signature`. Payload is JSON, base64url-encoded, and always carries an expiry. */
export async function signValue(data: Record<string, unknown>, secret: string, ttlSeconds: number, now = Date.now()): Promise<string> {
  const payload = b64url(enc.encode(JSON.stringify({ ...data, exp: Math.floor(now / 1000) + ttlSeconds })));
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret), enc.encode(payload));
  return `${payload}.${b64url(sig)}`;
}

/** Returns the payload only if the signature matches and it has not expired. */
export async function verifyValue<T extends Record<string, unknown>>(token: string | undefined, secret: string, now = Date.now()): Promise<(T & { exp: number }) | null> {
  try {
    if (!token || !secret) return null;
    const [payload, sig, extra] = token.split(".");
    if (!payload || !sig || extra !== undefined) return null;
    const ok = await crypto.subtle.verify("HMAC", await hmacKey(secret), fromB64url(sig), enc.encode(payload));
    if (!ok) return null;
    const data = JSON.parse(new TextDecoder().decode(fromB64url(payload))) as T & { exp: number };
    return typeof data.exp === "number" && data.exp * 1000 > now ? data : null;
  } catch {
    return null;
  }
}

export const randomToken = (bytes = 32) => b64url(crypto.getRandomValues(new Uint8Array(bytes)));
export const pkceChallenge = async (verifier: string) => b64url(await crypto.subtle.digest("SHA-256", enc.encode(verifier)));

/** Only same-site paths: blocks `//evil.com`, `/\evil.com`, absolute URLs, and control characters or whitespace
 *  (browsers strip tab/newline, so `/\t/evil.com` would otherwise become `//evil.com`). */
export const safeNext = (value: string | null | undefined) =>
  value && value.length <= 512 && /^\/(?![/\\])/.test(value) && !/[\u0000-\u0020\u007f-\u009f]/.test(value) ? value : "/";

export function authConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID, clientSecret = process.env.GOOGLE_CLIENT_SECRET, secret = process.env.AUTH_SECRET;
  return clientId && clientSecret && secret && secret.length >= 16 ? { clientId, clientSecret, secret } : null;
}

export function googleSignInStatus(): { available: boolean; reason: "ok" | "not-configured" } {
  return authConfig() ? { available: true, reason: "ok" } : { available: false, reason: "not-configured" };
}

const cookieValue = (header: string | null, name: string) =>
  header?.split(/;\s*/).map((p) => p.split("=")).find(([k]) => k === name)?.slice(1).join("=");

export async function getSession(request: Request): Promise<Session> {
  const cfg = authConfig();
  if (!cfg) return null;
  const data = await verifyValue<{ email: string; name?: string }>(cookieValue(request.headers.get("cookie"), SESSION_COOKIE), cfg.secret);
  return data && typeof data.email === "string" ? { email: data.email, name: data.name } : null;
}

export async function oauthState(redirectUri: string, next: string) {
  const cfg = authConfig();
  if (!cfg) throw new Error("Google sign-in is not configured");
  const state = randomToken(), nonce = randomToken(), verifier = randomToken(48);
  const params = new URLSearchParams({
    client_id: cfg.clientId, redirect_uri: redirectUri, response_type: "code", scope: "openid email profile",
    state, nonce, code_challenge: await pkceChallenge(verifier), code_challenge_method: "S256", prompt: "select_account",
  });
  return { url: `https://accounts.google.com/o/oauth2/v2/auth?${params}`, cookie: await signValue({ state, nonce, verifier, next: safeNext(next) }, cfg.secret, OAUTH_TTL) };
}

/** Validates the claims of an ID token received directly from Google's token endpoint. Returns the identity or null. */
export function validateIdToken(idToken: string, expected: { clientId: string; nonce: string }, now = Date.now()): { email: string; name?: string } | null {
  try {
    const parts = idToken.split(".");
    if (parts.length !== 3) return null;
    const c = JSON.parse(new TextDecoder().decode(fromB64url(parts[1])));
    const aud = Array.isArray(c.aud) ? c.aud : [c.aud];
    if (!["https://accounts.google.com", "accounts.google.com"].includes(c.iss)) return null;
    if (!aud.includes(expected.clientId) || c.nonce !== expected.nonce) return null;
    if (typeof c.exp !== "number" || c.exp * 1000 <= now) return null;
    if (c.email_verified !== true || typeof c.email !== "string") return null;
    return { email: c.email, name: typeof c.name === "string" ? c.name : undefined };
  } catch {
    return null;
  }
}

export async function completeSignIn(request: Request, redirectUri: string): Promise<{ session: string; next: string } | null> {
  const cfg = authConfig();
  if (!cfg) return null;
  const url = new URL(request.url);
  const code = url.searchParams.get("code"), state = url.searchParams.get("state");
  const saved = await verifyValue<{ state: string; nonce: string; verifier: string; next: string }>(cookieValue(request.headers.get("cookie"), OAUTH_COOKIE), cfg.secret);
  if (!code || !state || !saved || saved.state !== state) return null;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, client_id: cfg.clientId, client_secret: cfg.clientSecret, redirect_uri: redirectUri, grant_type: "authorization_code", code_verifier: saved.verifier }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) return null;
  const { id_token } = (await res.json()) as { id_token?: string };
  const identity = id_token ? validateIdToken(id_token, { clientId: cfg.clientId, nonce: saved.nonce }) : null;
  if (!identity) return null;
  return { session: await signValue(identity, cfg.secret, SESSION_TTL), next: safeNext(saved.next) };
}
