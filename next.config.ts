import type { NextConfig } from "next";

// Next's bootstrap uses inline scripts, so script-src needs 'unsafe-inline'; everything else is locked to this origin.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");
const security = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  experimental: { optimizePackageImports: ["lucide-react"] },
  async headers() {
    return [
      // HTML documents must revalidate so a deploy never serves old markup that points at old client code.
      // /_next/static (content-hashed) keeps Next's immutable caching: it is excluded here.
      { source: "/((?!_next/static|_next/image|api/).*)", headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }] },
      // Sign-in, session and research responses carry cookies or per-user results: never cacheable by anyone.
      { source: "/api/auth/:path*", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
      { source: "/api/session", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
      // Public guide data is rebuilt on every deploy, so a shared cache may keep it for an hour, not a year.
      { source: "/api/guides/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=0, s-maxage=3600" }] },
      { source: "/api/guides", headers: [{ key: "Cache-Control", value: "public, max-age=0, s-maxage=3600" }] },
      { source: "/api/research", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
      { source: "/:path*", headers: security },
    ];
  },
};
export default nextConfig;
