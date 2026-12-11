import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { guides } from "@/lib/guides";
import { sourceChecks } from "@/lib/source-checks";
import { COMPOSIO_CHECKED } from "@/lib/composio-catalog";
import { portals } from "@/lib/portals";
import { keyFacts } from "@/lib/key-facts";
import { accuracy, ACCURACY_RUN, FIRST_RUN_TUNED } from "@/lib/accuracy";

export const metadata: Metadata = {
  title: "Evidence and known misses | AuthPilot",
  description: "What AuthPilot tested first-hand, where every claim comes from, and what it still gets wrong.",
  alternates: { canonical: "/evidence" },
};

const REPO = "https://github.com/heykav/authpilot";

export default function Evidence() {
  const concise = guides.filter((g) => g.tier === "concise");
  const blockers = concise.flatMap((g) => g.blockers);
  const quoted = blockers.filter((b) => b.source).length;
  const sources = concise.flatMap((g) => g.evidence.filter((e) => e.url && !/^Quoted for a blocker/.test(e.claim)));
  const fetched = sources.filter((e) => sourceChecks[e.url!] === "verified").length;
  const kinds = guides.reduce<Record<string, number>>((a, g) => ({ ...a, [g.composio.kind]: (a[g.composio.kind] ?? 0) + 1 }), {});
  const tested = guides.filter((g) => g.fieldTest);
  const right = (r: (typeof accuracy)[number]) => r.oauth && r.review === r.expectReview;
  const score = (set: string) => { const rs = accuracy.filter((r) => r.set === set); return { ok: rs.filter(right).length, of: rs.length }; };
  const tuned = score("tuned"), held = score("held-out");
  const needs = accuracy.filter((r) => r.expectReview), noNeed = accuracy.filter((r) => !r.expectReview);

  return (
    <LegalPage title="Evidence and known misses" updated="5 December 2026">
      <p>How sure AuthPilot is about each kind of claim, what was tested first-hand, and what it still gets wrong. Code, tests and the full method are in the <a href={REPO}>repository</a> and its <a href={`${REPO}#readme`}>README</a>.</p>

      <h2>Tested first-hand</h2>
      <ul>
        {tested.map((g) => <li key={g.slug}><Link href={`/guides/${g.slug}#tried`}>{g.name}</Link> ({g.fieldTest!.date}): {g.fieldTest!.outcome}</li>)}
      </ul>
      <p>Every other guide is documentation-based. Slack was not field-tested because no Slack workspace was available.</p>

      <h2>Where the library’s claims come from</h2>
      <ul>
        <li><b>{guides.length - concise.length} deep guides</b> cite an official page (or our own test) for each claim.</li>
        <li><b>{concise.length} starter guides:</b> {fetched} of {sources.length} linked source pages were fetched live and discuss authorization; the rest are labelled “not checked”.</li>
        <li><b>Blockers:</b> {quoted} of {blockers.length} concise-guide blockers quote a sentence from an official page. The other {blockers.length - quoted} are labelled “Our note · not confirmed in the docs”.</li>
        <li><b>Composio catalog</b> (read {COMPOSIO_CHECKED}): {kinds.managed ?? 0} apps have Composio-managed OAuth, {kinds["own-app"] ?? 0} are listed but need your own OAuth app, {kinds.keys ?? 0} connect with keys or client credentials, {kinds.related ?? 0} has only a related toolkit and {kinds.absent ?? 0} are not listed.</li>
        <li><b>Key facts:</b> {Object.keys(keyFacts).length} widely used apps carry {Object.values(keyFacts).flat().length} sentences quoted word for word from their official OAuth docs. A script proposed them; the first 15 were kept by a person, the newer ones were picked by an AI assistant and checked word for word against the fetched page. Each shows the date its page was read.</li>
        <li><b>Icons</b> are each provider’s own app icon or favicon, taken from its website and stored on this site. Freshdesk shows the Freshworks icon, which is what Freshdesk’s site serves.</li>
        <li><b>Difficulty and effort</b> are AuthPilot estimates everywhere except Google basic sign-in, which we timed. No approval duration is ever stated unless a provider page states it, and then it is quoted.</li>
      </ul>

      <h2>How often the live checker is wrong</h2>
      <p>We ran the live checker (page scan only, no AI) on {accuracy.length} library apps whose answers we already know, starting at each app’s official auth docs, and asked two things: does it find OAuth, and does it find whether public apps need the provider’s review? Run on {ACCURACY_RUN} with <a href={`${REPO}/blob/main/scripts/accuracy.ts`}>scripts/accuracy.ts</a>.</p>
      <p><b>Read this score with care.</b> Every test starts from the correct docs page, so it does not test what a reviewer types into the box. Half the apps have no review step, which pads “fully right”. And the “no review” labels for Asana and Notion are our reading of mixed docs: Asana’s directory listing is optional, but Notion’s own guide says public integrations are reviewed.</p>
      <ul>
        <li><b>{tuned.ok} of {tuned.of}</b> fully right on the set we tuned the rules against (it was {FIRST_RUN_TUNED.both} of {FIRST_RUN_TUNED.of} before tuning).</li>
        <li><b>{held.ok} of {held.of}</b> fully right on {held.of} apps held out until after tuning. This is the fairer number.</li>
        <li>It never claimed a review step that isn’t there ({noNeed.filter((r) => !r.review).length} of {noNeed.length} correct). But it found the review step for only {needs.filter((r) => r.review).length} of the {needs.length} apps that have one: those rules usually sit on pages it can’t reach, and some sites ({accuracy.filter((r) => r.error).map((r) => r.name).join(", ")}) block automated visitors. So a live result that finds no review means “not confirmed”, and the result says so.</li>
      </ul>
      <table className="acc">
        <thead><tr><th>App</th><th>Set</th><th>OAuth found</th><th>Review: expected</th><th>Review: found</th><th></th></tr></thead>
        <tbody>
          {accuracy.map((r) => (
            <tr key={r.slug} className={right(r) ? "" : "miss"}>
              <td><Link href={`/guides/${r.slug}`}>{r.name}</Link></td><td>{r.set}</td><td>{r.oauth ? "Yes" : "No"}</td><td>{r.expectReview ? "Yes" : "No"}</td><td>{r.review ? "Yes" : "No"}</td><td>{right(r) ? "Right" : r.error ? "Miss (site blocked us)" : "Miss"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>How live checks decide</h2>
      <ul>
        <li>Library apps return their guide; names like “Meta” ask which app you mean; likely typos (“Slak”) suggest the guide first.</li>
        <li>{Object.keys(portals).length} well-known apps outside the library start at their official developer docs, each confirmed to load. Other names are a <code>.com</code> guess, and the result says so.</li>
        <li>A review requirement, approval time or partner program counts only when one prose sentence about apps states it. Menus, marketing lines, code and template strings are rejected.</li>
        <li>An AI cross-check is kept only if every claim it makes is a word-for-word quote from a fetched page.</li>
      </ul>

      <h2>Mistakes found in review, and what changed</h2>
      <ul>
        <li>A “Partner Program” affiliate link made Kajabi look like it needed app review. Review now needs a real sentence about apps.</li>
        <li>Stripe’s “approval wait” was a sentence about Capital loan payouts, labelled “tested”. Waits now need a sentence about reviewing an app, and live facts are labelled “Found on the page”, never “tested”.</li>
        <li>TikTok’s wait quote was an unfilled code template, and an Eventbrite “scope” quote was about fees. Code-like text is now rejected and scope quotes need an OAuth context.</li>
        <li>Spotify came back “Unknown” and “Microsoft Teams” errored: known apps now start at their docs, and Teams opens the Microsoft guide.</li>
        <li>Facebook’s guide claimed App Review needs a screencast; its source didn’t say so, so the claim was removed. PagerDuty’s and Personio’s blockers contradicted their own docs and were corrected.</li>
        <li>The Slack guide cited a 2021 changelog and missed Slack’s May 2025 change: commercial apps outside the Marketplace are limited to 1 request a minute when reading message history. It now quotes that change and the Marketplace’s 10-install entry bar.</li>
        <li>Under a burst of a few hundred requests the site returned 500/503 (“Worker exceeded resource limits”). Pages are now served as prebuilt static files.</li>
        <li>A browser-only “sign in after one check” wall protected nothing. Live checks now require a Google sign-in that the server enforces; library guides stay open.</li>
        <li>Typing “Toggl Track” guessed toggltrack.com, a parked page, and reported it as the site. A guessed multi-word name now falls back to the brand site (toggl.com) when the first guess has no real page, and the link, trace and summary name the same address.</li>
        <li>Re-checking Composio’s catalog on 5 Dec 2026 found one change since the first read: X now lists Composio-managed OAuth. The 11 apps marked “not in the catalog” were re-checked and are still absent.</li>
        <li>The search box suggested nothing for a typo like “spotfiy” while the API suggested Spotify. Both now use the same matching.</li>
      </ul>

      <h2>Still uncertain</h2>
      <ul>
        <li>Live checks read public HTML. Docs that need JavaScript, a login, or block bots give thin answers, and a missing finding is not proof of absence.</li>
        <li>The unconfirmed blocker notes include important ones (X’s paid tiers, TikTok’s app review).</li>
        <li>The Composio catalog changes; the status shown is as of {COMPOSIO_CHECKED}.</li>
      </ul>
    </LegalPage>
  );
}
