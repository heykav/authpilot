import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "@/components/brand";
import { SiteFooter } from "@/components/site-footer";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <div className="shell">
      <header className="site-nav"><div className="site-nav-inner"><Link href="/" className="brand-link" aria-label="AuthPilot home"><Brand /></Link></div></header>
      <main className="container legal">
        <h1>{title}</h1>
        <p className="legal-updated">Last updated {updated}</p>
        {children}
        <p><Link href="/">Back to AuthPilot</Link></p>
      </main>
      <SiteFooter />
    </div>
  );
}
