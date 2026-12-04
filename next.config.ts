import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: { optimizePackageImports: ["lucide-react"] },
  async headers() {
    return [
      // HTML documents must revalidate so a deploy never serves old markup that points at old client code.
      // /_next/static (content-hashed) keeps Next's immutable caching: it is excluded here.
      { source: "/((?!_next/static|_next/image).*)", headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }] },
    ];
  },
};
export default nextConfig;
