"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bot, Check, CircleAlert, ExternalLink, FileText, FlaskConical, Link2, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import type { Guide } from "@/lib/guides";
import { shortEffort, type GuideCard } from "@/lib/catalog";
import { composioShort, composioUrl, COMPOSIO_CHECKED } from "@/lib/composio-catalog";
import { useProgress } from "@/lib/browser-store";
import { KEY_FACTS_CHECKED } from "@/lib/key-facts";
import { guideToMarkdown } from "@/lib/markdown";
import { Brand } from "./brand";
import { Meter } from "./meter";
import { SectionNav } from "./section-nav";
import { SiteFooter } from "./site-footer";
import { AppIcon } from "@/components/app-icon";

const evidenceLabel = { verified: "From official source", unverified: "Official link · not checked", estimated: "Our estimate", tested: "Tested" } as const;

export default function GuideView({ guide, related = [] }: { guide: Guide; related?: readonly GuideCard[] }) {
  const [path, setPath] = useState(0);
  const [copied, setCopied] = useState<"done" | "md" | "failed" | null>(null);
  const { completed, toggle } = useProgress();
  const steps = guide.paths[path].steps;
  const doneCount = steps.filter((_, i) => completed[`${guide.slug}-${path}-${i}`]).length;
  const verified = guide.evidence.filter((e) => e.status === "verified").length;
  const tested = guide.evidence.filter((e) => e.status === "tested").length;
  const officialLinks = guide.evidence.filter((e) => e.url).length;
  const concise = guide.tier === "concise";

  const copy = async () => {
    try { await navigator.clipboard.writeText(`${location.origin}/guides/${guide.slug}`); setCopied("done"); } catch { setCopied("failed"); }
  };
  const copyMd = async () => {
    try { await navigator.clipboard.writeText(guideToMarkdown(guide)); setCopied("md"); } catch { setCopied("failed"); }
  };
  const test = guide.fieldTest;
  // Copy feedback is temporary; failures stay until the next action so the hint can be read.
  useEffect(() => { if (copied !== "done" && copied !== "md") return; const t = window.setTimeout(() => setCopied(null), 2400); return () => window.clearTimeout(t); }, [copied]);

  return (
    <div className="guide-page">
      <header className="guide-nav">
        <Link className="ghost" href="/">← All apps</Link>
        <Brand />
        <div className="nav-actions">
          <button className="ghost" onClick={copyMd}>{copied === "md" ? <><Check aria-hidden="true" /> Markdown copied</> : <><FileText aria-hidden="true" /> Copy Markdown</>}</button>
          <button className="ghost accent" onClick={copy}>{copied === "done" ? <><Check aria-hidden="true" /> Link copied</> : <><Link2 aria-hidden="true" /> Copy link</>}</button>
        </div>
      </header>
      {copied === "failed" && <p className="muted center" role="status">Couldn’t copy automatically. Copy the address from your browser’s address bar, or open /api/guides/{guide.slug}/markdown.</p>}

      <main className="guide-main">
        <section className="guide-hero">
          <AppIcon slug={guide.slug} initials={guide.initials} accent={guide.accent} size="large" />
          <div>
            <span className="kicker">{concise ? "Starter guide" : "Deep guide"} · {guide.category}{test && <> · <span className="tested-pill"><FlaskConical aria-hidden="true" /> Field-tested {test.date}</span></>}</span>
            <h1>{guide.name} OAuth</h1>
            <p>{guide.summary}</p>
          </div>
          <div className="badge"><ShieldCheck aria-hidden="true" />{concise ? <><b>{officialLinks} official {officialLinks === 1 ? "source" : "sources"}</b><small>{verified ? "checked live" : "linked, not machine-checked"}</small></> : <><b>{verified + tested} of {guide.evidence.length}</b><small>{tested ? "claims tested by us or from official sources" : "claims from official sources"}</small></>}</div>
        </section>

        <dl className="stats four stagger">
          <div><dt>How hard</dt><dd><Meter value={guide.difficulty} /></dd></div>
          <div><dt>Your active effort</dt><dd>{guide.effort}</dd></div>
          <div><dt>Wait for approval</dt><dd>{guide.wait}</dd></div>
          <div><dt>Sign-in method</dt><dd>{guide.authType}</dd></div>
          <div><dt>In Composio’s catalog</dt><dd>{composioShort[guide.composio.kind]}</dd></div>
        </dl>

        <SectionNav items={[["steps", "Steps"], ...(test ? [["tried", "We tried it"] as [string, string]] : []), ...(guide.facts ? [["facts", "Key facts"] as [string, string]] : []), ["blockers", "Blockers"], ["own-app", "Own app?"], ["sources", "Sources"]]} />

        <section className="callout pop"><Sparkles aria-hidden="true" /><div><small>Recommended start</small><b>{guide.decision}</b></div></section>

        <section id="steps" aria-labelledby="g-path">
          <h2 id="g-path">Pick your situation</h2>
          <p className="muted">{guide.scopeNote}</p>
          <div className="path-tabs" role="radiogroup" aria-label="Situation" onKeyDown={(e) => { const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0; if (!d) return; e.preventDefault(); const n = (path + d + guide.paths.length) % guide.paths.length; setPath(n); (e.currentTarget.children[n] as HTMLElement).focus(); }}>
            {guide.paths.map((p, i) => (
              <button key={p.label} role="radio" aria-checked={i === path} tabIndex={i === path ? 0 : -1} className={i === path ? "active" : ""} onClick={() => setPath(i)}>{p.label}<small>{p.when}</small></button>
            ))}
          </div>
          <div className="progress">
            <div className="bar" aria-hidden="true"><i style={{ width: `${(doneCount / steps.length) * 100}%` }} /></div>
            <span aria-live="polite">{doneCount} of {steps.length} steps done · saved in this browser</span>
          </div>
          <ul className="checklist stagger" key={path}>
            {steps.map((step, i) => {
              const key = `${guide.slug}-${path}-${i}`;
              const done = Boolean(completed[key]);
              return (
                <li key={key}>
                  <button className={done ? "done" : ""} aria-pressed={done} onClick={() => toggle(key)}>
                    <span className="num" aria-hidden="true">{done ? <Check /> : i + 1}</span>
                    <b>{step.text}</b>
                    <small className={step.human ? "human" : ""}>{step.human ? <><UserRound aria-hidden="true" /> You do this</> : "An agent can prepare or check this"}</small>
                  </button>
                </li>
              );
            })}
          </ul>
          {doneCount === steps.length && <p className="all-done pop" role="status"><Check aria-hidden="true" /> All {steps.length} steps done. Run one real sign-in end to end before you ship.</p>}
        </section>

        {test && (
          <section id="tried" aria-labelledby="g-test" className="panel field-test reveal">
            <h2 id="g-test"><FlaskConical aria-hidden="true" /> We tried it · {test.date}</h2>
            <p><b>Goal:</b> {test.goal}</p>
            <p className="outcome"><b>Outcome:</b> {test.outcome}</p>
            <div className="columns two">
              <div>
                <h3 className="kicker"><Bot aria-hidden="true" /> The agent did</h3>
                <ul className="ticks">{test.agentDid.map((s) => <li key={s}><Check aria-hidden="true" />{s}</li>)}</ul>
              </div>
              <div>
                <h3 className="kicker"><UserRound aria-hidden="true" /> A person had to</h3>
                <ul className="ticks human">{test.humanDid.map((s) => <li key={s}><UserRound aria-hidden="true" />{s}</li>)}</ul>
              </div>
            </div>
            <h3 className="kicker">What we saw</h3>
            <ul className="observations">
              {test.observations.map((o) => <li key={o.text} className={o.kind}><span className={`tag obs-${o.kind}`}>{o.kind === "worked" ? "Worked" : o.kind === "blocker" ? "Blocker" : "Nuance"}</span><p>{o.text}</p></li>)}
            </ul>
          </section>
        )}

        {guide.facts && (
          <section id="facts" aria-labelledby="g-facts" className="reveal">
            <h2 id="g-facts">Key facts from the docs</h2>
            <p className="muted">Word for word from {guide.name}’s official OAuth docs. Each quote links to the page it came from and shows when that page was read.</p>
            <ul className="facts">
              {guide.facts.map((f) => (
                <li key={f.quote}><span className="tag verified">{f.topic}</span><blockquote>“{f.quote}”</blockquote> <a href={f.url} target="_blank" rel="noopener noreferrer">{new URL(f.url).hostname.replace(/^www\./, "")}<ExternalLink aria-hidden="true" /><span className="visually-hidden"> (opens in a new tab)</span></a> <span className="muted">read {f.retrieved ?? KEY_FACTS_CHECKED}</span></li>
              ))}
            </ul>
          </section>
        )}

        <section id="blockers" aria-labelledby="g-block" className="reveal">
          <h2 id="g-block">What usually goes wrong</h2>
          <p className="muted">Sort these out before you promise a launch date.{concise && " Each one is either quoted from an official page or marked as our note to confirm."}</p>
          <div className="blockers">
            {guide.blockers.map((b) => (
              <div key={b.title}><CircleAlert aria-hidden="true" /><span>
                <b>{b.title}</b><p>{b.detail}</p><small>→ {b.action}</small>
                {b.source
                  ? <blockquote className="blocker-src"><span className="tag verified">From the docs</span>“{b.source.quote}” <a href={b.source.url} target="_blank" rel="noopener noreferrer">{new URL(b.source.url).hostname.replace(/^www\./, "")}<ExternalLink aria-hidden="true" /><span className="visually-hidden"> (opens in a new tab)</span></a></blockquote>
                  : concise && <span className="blocker-src note"><span className="tag estimated">Our note · not confirmed in the docs</span></span>}
              </span></div>
            ))}
          </div>
        </section>

        <section id="own-app" aria-labelledby="g-own" className="reveal">
          <h2 id="g-own">Do you need your own {guide.name} OAuth app?</h2>
          <p className="muted">Three pieces connect: the <b>provider OAuth app</b> (client ID, secret, consent screen, any review) → <b>your integration</b> (the auth config that uses it) → <b>each user’s connection</b> (their consent and tokens). You only register an app if you can’t borrow one.</p>
          <div className="own-grid">
            <div className={`own-card${guide.managed ? " pick" : ""}`}>
              <small>{composioShort[guide.composio.kind]} · checked {new Date(`${COMPOSIO_CHECKED}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}</small>
              <b>{guide.managed ? "Use Composio-managed auth" : guide.composio.kind === "absent" ? `${guide.name} isn’t in Composio’s catalog` : "Composio doesn’t provide the OAuth app"}</b>
              <p>{guide.managed
                ? "Composio’s own OAuth app handles the provider side, so there is nothing to register or get reviewed. Users see Composio’s app on the consent screen. Shared apps can hit shared rate limits as you grow."
                : guide.composio.kind === "absent"
                  ? "We found no toolkit page under this app’s name. Build a custom integration with your own app or credentials."
                  : guide.composio.note ?? `Composio connects ${guide.name}, but you bring the credentials: register your own app (or have customers supply keys) and add them to a custom auth config.`}
                {guide.composio.toolkits.length > 0 && <> {guide.composio.toolkits.map((t, i) => <span key={t.slug}>{i ? ", " : ""}<a href={composioUrl(t.slug)} target="_blank" rel="noopener noreferrer">{t.slug}<span className="visually-hidden"> toolkit (opens in a new tab)</span></a></span>)}</>}
              </p>
            </div>
            <div className={`own-card${guide.managed ? "" : " pick"}`}>
              <small>This guide</small>
              <b>Bring your own OAuth app</b>
              <p>You register an app with {guide.name}: users see your brand, you control scopes and quota, and you own any review. Then add its client ID and secret to a custom auth config.</p>
            </div>
          </div>
        </section>

        <p className="muted"><Link href={`/compare?apps=${guide.slug}`}>Compare {guide.name} with other apps</Link></p>

        <section id="sources" aria-labelledby="g-src" className="reveal">
          <details className="sources-box">
          <summary><h2 id="g-src">Sources and how sure we are · {guide.evidence.length}</h2></summary>
          <div>
          <p className="muted">{concise ? `${officialLinks} official ${officialLinks === 1 ? "link" : "links"}. ${verified ? "Pages marked “From official source” were fetched live and discuss authorization." : "These pages were not machine-checked, so treat the steps as a starting point and confirm them in the docs."} Effort and difficulty are our estimates; no approval timeline is claimed.` : `${tested ? `${tested} ${tested === 1 ? "claim was" : "claims were"} tested by us first-hand; ` : ""}${verified} of ${guide.evidence.length} come straight from the provider’s own pages. The rest are our estimates and are labelled.`}</p>
          <ul className="evidence">
            {guide.evidence.map((e) => (
              <li key={e.claim}>
                <div>
                  <p>{e.claim}</p>
                  {e.url ? <a href={e.url} target="_blank" rel="noopener noreferrer">{e.source}<ExternalLink aria-hidden="true" /><span className="visually-hidden"> (opens in a new tab)</span></a> : <small>{e.source}</small>}
                </div>
                <span className={`tag ${e.status}`}>{evidenceLabel[e.status]}</span>
              </li>
            ))}
          </ul>
          </div>
          </details>
        </section>
        {related.length > 0 && (
          <section aria-labelledby="g-related" className="reveal">
            <h2 id="g-related">More {guide.category} guides</h2>
            <div className="related">
              {related.map((g) => (
                <Link key={g.slug} href={`/guides/${g.slug}`} className="card related-card spot">
                  <AppIcon slug={g.slug} initials={g.initials} accent={g.accent} size="small" />
                  <span className="s-text"><b>{g.name}</b><small>{g.fieldTested ? "Field-tested · " : g.tier === "anchor" ? "Deep guide · " : ""}{shortEffort(g.effort)}</small></span>
                  <Meter value={g.difficulty} bare />
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
