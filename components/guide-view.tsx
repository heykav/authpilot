"use client";
import { useState } from "react";
import Link from "next/link";
import { Check, CircleAlert, ExternalLink, Link2, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import type { Guide } from "@/lib/guides";
import { useProgress } from "@/lib/browser-store";
import { Brand } from "./brand";

const evidenceLabel = { verified: "From official source", unverified: "Official link · not checked", estimated: "Our estimate", tested: "Tested" } as const;

export default function GuideView({ guide }: { guide: Guide }) {
  const [path, setPath] = useState(0);
  const [copied, setCopied] = useState<"done" | "failed" | null>(null);
  const { completed, toggle } = useProgress();
  const steps = guide.paths[path].steps;
  const doneCount = steps.filter((_, i) => completed[`${guide.slug}-${path}-${i}`]).length;
  const verified = guide.evidence.filter((e) => e.status === "verified").length;
  const officialLinks = guide.evidence.filter((e) => e.url).length;
  const concise = guide.tier === "concise";

  const copy = async () => {
    try { await navigator.clipboard.writeText(`${location.origin}/guides/${guide.slug}`); setCopied("done"); } catch { setCopied("failed"); }
  };

  return (
    <div className="guide-page">
      <header className="guide-nav">
        <Link className="ghost" href="/">← All apps</Link>
        <Brand />
        <button className="ghost accent" onClick={copy}>{copied === "done" ? <><Check aria-hidden="true" /> Link copied</> : <><Link2 aria-hidden="true" /> Copy shareable link</>}</button>
      </header>
      {copied === "failed" && <p className="muted center" role="status">Couldn’t copy automatically — copy the address from your browser’s address bar.</p>}

      <main className="guide-main">
        <section className="guide-hero">
          <span className="app-icon large" style={{ background: guide.accent }} aria-hidden="true">{guide.initials}</span>
          <div>
            <span className="kicker">{concise ? "Concise guide" : "Deep guide"} · {guide.category}</span>
            <h1>{guide.name} OAuth</h1>
            <p>{guide.summary}</p>
          </div>
          <div className="badge"><ShieldCheck aria-hidden="true" />{concise ? <><b>{officialLinks} official {officialLinks === 1 ? "source" : "sources"}</b><small>{verified ? "checked live" : "linked, not machine-checked"}</small></> : <><b>{verified} of {guide.evidence.length}</b><small>claims from official sources</small></>}</div>
        </section>

        <dl className="stats four">
          <div><dt>How hard</dt><dd>{guide.difficulty}</dd></div>
          <div><dt>Your active effort</dt><dd>{guide.effort}</dd></div>
          <div><dt>Wait for approval</dt><dd>{guide.wait}</dd></div>
          <div><dt>Sign-in method</dt><dd>{guide.authType}</dd></div>
          <div><dt>Composio managed auth</dt><dd>{guide.managed ? "Available" : "Check catalog"}</dd></div>
        </dl>

        <section className="callout"><Sparkles aria-hidden="true" /><div><small>Recommended start</small><b>{guide.decision}</b></div></section>

        <section aria-labelledby="g-path">
          <h2 id="g-path">Pick your situation</h2>
          <p className="muted">{guide.scopeNote}</p>
          <div className="path-tabs" role="group" aria-label="Situation">
            {guide.paths.map((p, i) => (
              <button key={p.label} aria-pressed={i === path} className={i === path ? "active" : ""} onClick={() => setPath(i)}>{p.label}<small>{p.when}</small></button>
            ))}
          </div>
          <p className="progress" aria-live="polite">{doneCount} of {steps.length} steps done · saved in this browser</p>
          <ul className="checklist">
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
        </section>

        <section aria-labelledby="g-block">
          <h2 id="g-block">What usually goes wrong</h2>
          <p className="muted">Sort these out before you promise a launch date.</p>
          <div className="blockers">
            {guide.blockers.map((b) => (
              <div key={b.title}><CircleAlert aria-hidden="true" /><span><b>{b.title}</b><p>{b.detail}</p><small>→ {b.action}</small></span></div>
            ))}
          </div>
        </section>

        <section aria-labelledby="g-src" className="panel">
          <h2 id="g-src">Sources and how sure we are</h2>
          <p className="muted">{concise ? `${officialLinks} official ${officialLinks === 1 ? "link" : "links"}. ${verified ? "Pages marked “From official source” were fetched live and discuss authorization." : "These pages were not machine-checked, so treat the steps as a starting point and confirm them in the docs."} Effort and difficulty are our estimates; no approval timeline is claimed.` : `${verified} of ${guide.evidence.length} claims come straight from the provider’s own pages. The rest are our estimates and are labelled.`}</p>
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
        </section>
      </main>
    </div>
  );
}
