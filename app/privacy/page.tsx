import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Privacy | AuthPilot", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <LegalPage title="Privacy" updated="5 December 2026">
      <p>AuthPilot is a free tool. It does not sell or share your data. It has no database of users or checks.</p>
      <h2>Google sign-in</h2>
      <p>If you sign in with Google, we ask only for your basic profile (<code>openid email profile</code>). We put your email address and name in a signed, httpOnly cookie in your browser so you stay signed in for up to 30 days. We do not store them on our servers, and we never see your Google password. Signing out deletes the cookie. You can also remove AuthPilot&apos;s access at any time from your Google Account permissions page.</p>
      <h2>App checks</h2>
      <p>When you check an app, the name or address you enter is sent to our server, which reads that app&apos;s public web pages. Page text may be passed to Cloudflare Workers AI to help summarise it. We do not keep a history of your checks.</p>
      <h2>Rate limiting</h2>
      <p>Live checks need a Google sign-in. To stop abuse, Cloudflare limits how many checks one IP address can start per minute. We do not store IP addresses or keep a count of your checks.</p>
      <h2>Your browser</h2>
      <p>Checklist progress is saved in your browser&apos;s local storage. Clearing site data removes them.</p>
      <h2>Hosting</h2>
      <p>AuthPilot runs on Cloudflare, which may keep standard request logs (such as IP address and time) under its own privacy policy.</p>
      <h2>Contact</h2>
      <p>Questions: open an issue at <a href="https://github.com/heykav/authpilot/issues">github.com/heykav/authpilot</a>.</p>
    </LegalPage>
  );
}
