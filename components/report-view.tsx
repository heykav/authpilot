import { forwardRef } from "react";
import { Check, CircleAlert, ExternalLink, Radar, UserRound, X } from "lucide-react";
import type { Label, Report } from "@/lib/research";
import { Meter } from "./meter";

const labelText: Record<Label, string> = { found: "Found on the page", estimate: "Our estimate", unknown: "Not confirmed" };
const shortUrl = (u: string) => { const x = new URL(u); const path = x.pathname.length > 32 ? `${x.pathname.slice(0, 30)}…` : x.pathname; return `${x.hostname.replace(/^www\./, "")}${path === "/" ? "" : path}`; };
const Tag = ({ label }: { label: Label }) => <span className={`tag ${label}`}>{labelText[label]}</span>;

export const ReportView = forwardRef<HTMLHeadingElement, { report: Report }>(function ReportView({ report }, headingRef) {
  const host = new URL(report.target).hostname.replace(/^www\./, "");
  return (
    <article className="report">
      <header className="report-head">
        <span className="app-icon large live-badge" aria-hidden="true">{report.name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase() || "?"}</span>
        <div className="report-title">
          <span className="kicker"><Radar aria-hidden="true" /> Live check · not a reviewed guide</span>
          <h2 ref={headingRef} tabIndex={-1}>{report.name}</h2>
          <span className="host">{host}{report.guessedFromName && " · guessed from the name"} · checked {new Date(report.investigatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}{report.aiChecked && " · AI cross-checked"}</span>
        </div>
      </header>

      <p className="reliability" role="note">Researched guidance, not a guarantee. AuthPilot may miss requirements hidden behind provider logins or unpublished review processes, and “none found” means “not confirmed”, not “none exists”.</p>
      <section aria-labelledby="r-found">
        <h3 id="r-found" className="kicker">What we found</h3>
        <p className="lede">{report.found}</p>
      </section>

      <dl className="stats">
        <div><dt>How hard</dt><dd><Meter value={report.difficulty.value} /></dd><Tag label={report.difficulty.label} /></div>
        <div><dt>Your active effort</dt><dd>{report.effort.value}</dd><Tag label={report.effort.label} /></div>
        <div><dt>Wait for approval</dt><dd>{report.wait.value}</dd><Tag label={report.wait.label} />{report.wait.quote && <q className="quote">{report.wait.quote}</q>}</div>
      </dl>

      {report.nuances.length > 0 && (
        <section aria-labelledby="r-req">
          <h3 id="r-req" className="kicker">Requirements and nuances · quoted from the docs</h3>
          <ul className="nuances stagger">
            {report.nuances.map((n) => (
              <li key={n.topic} className={n.blocker ? "blocker" : ""}>
                <span className="topic">{n.blocker && <CircleAlert aria-hidden="true" />}{n.topic}</span>
                <q>{n.quote}</q>
                <a href={n.url} target="_blank" rel="noopener noreferrer">{shortUrl(n.url)}<ExternalLink aria-hidden="true" /><span className="visually-hidden"> (opens in a new tab)</span></a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="columns two">
        <section aria-labelledby="r-next">
          <h3 id="r-next" className="kicker">What to do next</h3>
          <ol className="steps">{report.next.map((s) => <li key={s}>{s}</li>)}</ol>
        </section>
        <section aria-labelledby="r-you">
          <h3 id="r-you" className="kicker">What you’ll need to do</h3>
          <ul className="ticks human">{report.youDo.map((s) => <li key={s}><UserRound aria-hidden="true" />{s}</li>)}</ul>
        </section>
      </div>

      <details className="report-more">
        <summary>See research and evidence ({report.sources.length} {report.sources.length === 1 ? "source" : "sources"})</summary>
        <div>
      <section aria-labelledby="r-trace">
        <h3 id="r-trace" className="kicker">What the agent tried</h3>
        <ol className="trace stagger">
          {report.trace.map((t) => (
            <li key={t.step} className={t.found ? "found" : "missing"}>
              {t.found ? <Check aria-hidden="true" /> : <X aria-hidden="true" />}
              <span>{t.step}<span className="visually-hidden">{t.found ? " — found" : " — not found"}</span></span>
              {t.url ? <a href={t.url} target="_blank" rel="noopener noreferrer">{shortUrl(t.url)}<span className="visually-hidden"> (opens in a new tab)</span></a> : <small>{t.found ? "" : "Not found"}</small>}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="r-src">
        <h3 id="r-src" className="kicker">Official sources we read</h3>
        {report.sources.length ? (
          <ul className="sources">
            {report.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}<ExternalLink aria-hidden="true" /><span className="visually-hidden"> (opens in a new tab)</span></a>
                {s.mentions.length > 0 && <small>Mentions {s.mentions.join(", ")}</small>}
              </li>
            ))}
          </ul>
        ) : <p className="muted">No pages with sign-in instructions were found, so there is nothing to cite yet.</p>}
      </section>

        </div>
      </details>

      <p className="fine">
        Checked {new Date(report.investigatedAt).toLocaleString()} from {report.sources.length ? "the pages above" : "the public website"}.
        Estimates are AuthPilot’s judgement, not the provider’s promise. Opening a shared link checks the public pages again, so the answer can change.
      </p>
    </article>
  );
});
