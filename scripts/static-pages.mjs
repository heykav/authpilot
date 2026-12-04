// Runs after `opennextjs-cloudflare build`. Copies Next's prerendered HTML into the asset directory so Cloudflare
// serves the home page, guides, evidence and legal pages as static files: no Worker invocation, no CPU limit.
// Writes _headers so those files carry the same security headers next.config.ts gives Worker responses.
import { readdirSync, copyFileSync, mkdirSync, writeFileSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import nextConfig from "../next.config.ts";

const SRC = ".next/server/app";
const OUT = ".open-next/assets";
const SKIP = /^(_not-found|_global-error|404|500)\.html$|opengraph-image/;

const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
const pages = walk(SRC).filter((f) => f.endsWith(".html") && !SKIP.test(relative(SRC, f)));
for (const f of pages) {
  const to = join(OUT, relative(SRC, f));
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(f, to);
}

const rules = await nextConfig.headers();
const security = rules.find((r) => r.source === "/:path*").headers;
const lines = ["/*", ...security.map((h) => `  ${h.key}: ${h.value}`), "  Cache-Control: public, max-age=0, must-revalidate", "",
  "/_next/static/*", "  ! Cache-Control", "  Cache-Control: public, max-age=31536000, immutable", "",
  "/logos/*", "  ! Cache-Control", "  Cache-Control: public, max-age=604800", ""];
writeFileSync(join(OUT, "_headers"), lines.join("\n"));
console.log(`static-pages: ${pages.length} HTML pages copied, _headers written`);
