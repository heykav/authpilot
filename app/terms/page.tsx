import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Terms | AuthPilot", alternates: { canonical: "/terms" } };

export default function Terms() {
  return (
    <LegalPage title="Terms" updated="5 December 2026">
      <p>AuthPilot is free to use. By using it you agree to these terms.</p>
      <h2>Guidance, not guarantees</h2>
      <p>Guides and live checks summarise public documentation and may be incomplete or out of date. Each result shows its sources and labels what was checked and what is an estimate. Always confirm requirements, review processes and timelines with the provider before relying on them.</p>
      <h2>Fair use</h2>
      <p>Don&apos;t use AuthPilot to overload other sites, to probe private networks, or for anything unlawful. We may limit or block abusive use.</p>
      <h2>No warranty</h2>
      <p>The service is provided as is, without warranties of any kind. To the extent the law allows, we are not liable for losses arising from its use.</p>
      <h2>Changes</h2>
      <p>We may update these terms; the date above shows the latest version.</p>
      <h2>Contact</h2>
      <p>Questions: open an issue at <a href="https://github.com/heykav/authpilot/issues">github.com/heykav/authpilot</a>.</p>
    </LegalPage>
  );
}
