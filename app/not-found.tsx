import Link from "next/link";
import { Brand } from "@/components/brand";
import { SiteFooter } from "@/components/site-footer";
import { NotFoundSearch } from "@/components/not-found-search";
import { guides } from "@/lib/guides";
import { toCard } from "@/lib/catalog";

export default function NotFound() {
  return (
    <div className="shell">
      <header className="site-nav"><div className="site-nav-inner"><Link href="/" className="brand-link" aria-label="AuthPilot home"><Brand /></Link></div></header>
      <main className="hero">
        <div className="hero-bg" aria-hidden="true"><div className="aurora"><i /><i /><i /></div><div className="grid-bg" /></div>
        <div className="container hero-inner">
          <p className="eyebrow"><span className="dot" aria-hidden="true" /> 404 · page not found</p>
          <h1>We don’t have <span className="shine">that page.</span></h1>
          <p className="sub">Search the library below. If the app isn’t in it, we’ll check its public developer docs live.</p>
          <NotFoundSearch cards={guides.map(toCard)} />
          <p className="sub small-links"><Link href="/">Back to home</Link></p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
