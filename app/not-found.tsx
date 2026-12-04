import Link from "next/link";
import { Brand } from "@/components/brand";

export default function NotFound() {
  return (
    <div className="shell">
      <header className="site-nav"><div className="site-nav-inner"><Link href="/" className="brand-link" aria-label="AuthPilot home"><Brand /></Link></div></header>
      <main className="hero"><div className="container hero-inner">
        <h1>We don’t have that guide.</h1>
        <p className="sub">Search for the app on the home screen — if it isn’t ready-made, we’ll check its public pages live.</p>
        <Link className="primary" href="/">Back to search</Link>
      </div></main>
    </div>
  );
}
