import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { guides } from "@/lib/guides";
import { COMPOSIO_CHECKED, composioUrl } from "@/lib/composio-catalog";

export const metadata: Metadata = {
  title: "Where Composio customers get stuck | AuthPilot",
  description: "Eight integrations with no Composio-managed OAuth and a provider gate quoted from the docs, and what Composio could do about each.",
  alternates: { canonical: "/for-composio" },
};

// Picked by hand from AuthPilot's own data: no Composio-managed OAuth app AND a provider gate quoted from official docs.
// The "what Composio could do" lines are proposals, not claims about Composio's plans.
const PICKS: { slug: string; fix: string }[] = [
  { slug: "spotify", fix: "A managed app would not help: it would hit the same Personal-tier user cap (owner plus five) unless Composio itself is approved for Business access. Say this on the toolkit page so customers find out before they build." },
  { slug: "docusign", fix: "Every customer’s own app has to go through DocuSign’s go-live review. A Composio-managed app that has already gone live would remove that step for all of them." },
  { slug: "amazon-seller", fix: "Only a related toolkit exists, and each developer needs role approval. List which roles each agent action needs, so customers request the right ones the first time." },
  { slug: "etsy", fix: "Not in the catalog. Commercial access is granted per app, so one Composio app approved once would spare every customer the request." },
  { slug: "rippling", fix: "Not in the catalog, and access is through Rippling’s partner approval. One Composio partnership would serve every customer; it can’t be self-served." },
  { slug: "wix", fix: "Listed, but customers bring their own app and face App Market review. A managed, already-reviewed Wix app would remove the review for everyone." },
  { slug: "pipedrive", fix: "Listed as bring-your-own-app, and public apps go through Marketplace approval. A managed app would turn a review per customer into one review." },
  { slug: "gusto", fix: "Production access needs Gusto’s approval. A managed app (or a Gusto partnership) is the only way to make this self-serve." },
];

const KIND = { managed: "Composio-managed OAuth", "own-app": "Listed: bring your own OAuth app", keys: "Listed: keys or client credentials", related: "Only a related toolkit", absent: "Not in the catalog" } as const;

export default function ForComposio() {
  const rows = PICKS.map((p) => ({ ...p, g: guides.find((g) => g.slug === p.slug)! }));
  return (
    <LegalPage title="Where Composio customers get stuck" updated="5 December 2026">
      <p>A proposal for Composio’s integrations team. These are eight apps in AuthPilot’s library where a customer can’t use Composio-managed OAuth <i>and</i> the provider puts a gate in the way that its own docs state. Each gate below is quoted from the provider’s docs. None of these providers publishes how long its review takes, so we don’t guess a number of days.</p>
      <p><b>How this was ranked:</b> from AuthPilot’s own data (Composio catalog read {COMPOSIO_CHECKED}), not from Composio’s support tickets. Checking these eight against real ticket volume would be the first step. X’s paid tiers, TikTok’s app review, Plaid and NetSuite are likely stuck points too, but their docs don’t yet give us a quoted gate, so they aren’t listed.</p>
      <ol className="stuck">
        {rows.map(({ slug, fix, g }) => {
          const gate = g.blockers.find((b) => b.source)!;
          return (
            <li key={slug}>
              <h2><Link href={`/guides/${slug}`}>{g.name}</Link> <small>{KIND[g.composio.kind]}{g.composio.toolkits[0] && <> · <a href={composioUrl(g.composio.toolkits[0].slug)}>catalog</a></>}</small></h2>
              <p><b>{gate.title}.</b> “{gate.source!.quote}” <a href={gate.source!.url}>{new URL(gate.source!.url).hostname.replace(/^www\./, "")}</a></p>
              <p><b>What Composio could do:</b> {fix}</p>
            </li>
          );
        })}
      </ol>
      <h2>The pattern</h2>
      <p>Most of these gates are reviews of the <i>app</i>, not the user. When Composio provides the app, it passes the review once and every customer skips it. When the customer must bring their own app, each one repeats the review. That repetition is the cost worth removing, starting with the apps customers ask for most.</p>
    </LegalPage>
  );
}
