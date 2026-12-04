import { logoFor } from "@/lib/logos";

/** A provider's official icon on a light tile, or its initials on its brand colour when there is no icon. */
export function AppIcon({ slug, initials, accent, size }: { slug: string; initials: string; accent: string; size?: "small" | "large" }) {
  const src = logoFor(slug);
  const cls = `app-icon${size ? ` ${size}` : ""}`;
  if (!src) return <span className={cls} style={{ background: accent }} aria-hidden="true">{initials}</span>;
  // eslint-disable-next-line @next/next/no-img-element -- tiny static icons; next/image would add a Worker round trip
  return <span className={`${cls} logo`} aria-hidden="true"><img src={src} alt="" width={64} height={64} loading="lazy" decoding="async" /></span>;
}
