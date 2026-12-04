import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Privacy — AuthPilot", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <LegalPage title="Privacy" updated="5 December 2026">
      <p>AuthPilot is a free tool. It does not sell or share your data. Its only database is the daily check counter described below.</p>
      <h2>Google sign-in</h2>
      <p>If you sign in with Google, we ask only for your basic profile (<code>openid email profile</code>). We put your email address and name in a signed, httpOnly cookie in your browser so you stay signed in for up to 30 days. We do not store them on our servers, and we never see your Google password. Signing out deletes the cookie. You can also remove AuthPilot&apos;s access at any time from your Google Account permissions page.</p>
      <h2>App checks</h2>
      <p>When you check an app, the name or address you enter is sent to our server, which reads that app&apos;s public web pages. Page text may be passed to Cloudflare Workers AI to help summarise it. We do not keep a history of your checks.</p>
      <h2>Daily check limit</h2>
      <p>To keep live checks free, each network (or signed-in account) gets a daily allowance. We count checks under a salted, one-way hash of your IP address — or of your email when signed in — combined with the date. The raw IP address and email are never stored, the hash cannot be reversed into them, and counts older than a day are deleted.</p>
      <h2>Your browser</h2>
      <p>Checklist progress and whether you have used your free check are saved in your browser&apos;s local storage. Clearing site data removes them.</p>
      <h2>Hosting</h2>
      <p>AuthPilot runs on Cloudflare, which may keep standard request logs (such as IP address and time) under its own privacy policy.</p>
      <h2>Contact</h2>
      <p>Questions: open an issue at <a href="https://github.com/heykav/authpilot/issues">github.com/heykav/authpilot</a>.</p>
    </LegalPage>
  );
}
