"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, ChevronRight, CircleAlert, Link2, LoaderCircle, Search } from "lucide-react";
import { findGuide, guides, liveExamples } from "@/lib/guides";
import { FREE_RUN_KEY, store } from "@/lib/browser-store";
import type { Report } from "@/lib/research";
import { Brand } from "./brand";
import { ReportView } from "./report-view";
import { SignInDialog, type GoogleStatus } from "./sign-in-dialog";

type Session = { authenticated: boolean; google: GoogleStatus };

export default function AuthPilot() {
  const router = useRouter();
  const [target, setTarget] = useState("");
  const [running, setRunning] = useState<string | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<"done" | "failed" | null>(null);
  const [showSignIn, setShowSignIn] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const latest = useRef(0);
  const booted = useRef(false);

  useEffect(() => {
    fetch("/api/session").then((r) => r.json()).then(setSession).catch(() => setSession({ authenticated: false, google: { available: false, reason: "not-configured" } }));
  }, []);
  useEffect(() => { if (report) headingRef.current?.focus(); }, [report]);

  // Authentication only ever comes from the server session. Nothing in the browser can mark a visitor as signed in.
  const authenticated = session?.authenticated === true;

  const check = useCallback(async (value: string, shared: boolean) => {
    const used = store.get(FREE_RUN_KEY);
    if (!shared && !authenticated && used && !used.split("\n").includes(value.toLowerCase())) {
      setShowSignIn(true);
      return;
    }
    const id = ++latest.current;
    setRunning(value); setReport(null); setError(null); setCopied(null);
    try {
      const res = await fetch("/api/research", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ target: value }) });
      const data = await res.json().catch(() => ({}));
      if (id !== latest.current) return;
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      setReport(data as Report);
      history.replaceState(null, "", `/?investigate=${encodeURIComponent((data as Report).target)}`);
      // Only a successful, non-shared check uses the free run; the first one is remembered together with its resolved address.
      if (!shared && !authenticated && !used) store.set(FREE_RUN_KEY, [value.toLowerCase(), (data as Report).target.toLowerCase()].join("\n"));
    } catch (e) {
      if (id === latest.current) setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      if (id === latest.current) setRunning(null);
    }
  }, [authenticated]);

  // A shared link reruns that target's public-page check once. It never counts as the visitor's free check.
  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    const shared = new URLSearchParams(location.search).get("investigate");
    if (!shared) return;
    const known = findGuide(shared);
    if (known) { router.replace(`/guides/${known.slug}`); return; }
    queueMicrotask(() => { setTarget(shared); void check(shared, true); });
  }, [check, router]);

  const submit = (value = target) => {
    const query = value.trim();
    if (query.length < 2 || running) return;
    const known = findGuide(query);
    if (known) { router.push(`/guides/${known.slug}`); return; }
    void check(query, false);
  };
  const reset = () => { latest.current++; setReport(null); setError(null); setTarget(""); setRunning(null); history.replaceState(null, "", "/"); };
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(location.href); setCopied("done"); } catch { setCopied("failed"); }
  };
  const closeSignIn = useCallback(() => setShowSignIn(false), []);

  const q = target.trim().toLowerCase();
  const matches = q ? guides.filter((g) => `${g.name} ${g.aliases.join(" ")}`.toLowerCase().includes(q)) : guides;
  const showHome = !report && !running && !error;
  const status = running ? `Checking ${running}…` : report ? `Result ready for ${report.name}.` : error ?? "";

  return (
    <div className="shell">
      <header className="site-nav">
        <div className="site-nav-inner">
          <Link href="/" className="brand-link" aria-label="AuthPilot home"><Brand /></Link>
          <span className="free-note">Free forever</span>
        </div>
      </header>

      <main>
        <section className="hero" aria-labelledby="page-title">
          <div className="container hero-inner">
            <p className="eyebrow">OAuth setup guides for AI agents</p>
            <h1 id="page-title">Connect any app.</h1>
            <p className="sub">Enter an app. Get the setup steps, approval time and blockers.</p>

            <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); submit(); }}>
              <Search aria-hidden="true" />
              <label className="visually-hidden" htmlFor="app-input">App name or website</label>
              <input id="app-input" autoFocus autoComplete="off" spellCheck={false} value={target} onChange={(e) => setTarget(e.target.value)} placeholder="Slack, Linear, or https://example.com" />
              <button className="primary" type="submit" disabled={Boolean(running) || target.trim().length < 2}>
                {running ? <><LoaderCircle className="spin" aria-hidden="true" /> Checking</> : <>Get the guide <ArrowRight aria-hidden="true" /></>}
              </button>
            </form>

            <div className="try" aria-labelledby="live-title">
              <span id="live-title">Not in the list? Try a live check:</span>
              {liveExamples.map((ex) => <button key={ex.label} className="chip" disabled={Boolean(running)} onClick={() => { setTarget(ex.label); submit(ex.target); }}>{ex.label}</button>)}
            </div>
            <p className="visually-hidden" role="status" aria-live="polite">{status}</p>
          </div>
        </section>

        <div className="container page">
          {showHome && (
            <>
              <section aria-labelledby="ready-title">
                <div className="section-title"><h2 id="ready-title">Ready-made guides</h2><p>Open one instantly — no check needed.</p></div>
                {matches.length ? (
                  <div className="card-grid">
                    {matches.map((g) => (
                      <Link key={g.slug} className="card app-card" href={`/guides/${g.slug}`}>
                        <span className="card-top">
                          <span className="app-icon" style={{ background: g.accent }} aria-hidden="true">{g.initials}</span>
                          <span className={`pill ${g.difficulty.toLowerCase()}`}>{g.difficulty}</span>
                        </span>
                        <b>{g.name}</b>
                        <small>{g.summary}</small>
                        <span className="card-foot">{g.effort} hands-on <ChevronRight aria-hidden="true" /></span>
                      </Link>
                    ))}
                  </div>
                ) : <p className="card muted pad-card">“{target.trim()}” isn’t in the ready-made list. Press <b>Get the guide</b> and we’ll check its public pages live.</p>}
              </section>

              <section aria-labelledby="what-title">
                <div className="section-title"><h2 id="what-title">What you get</h2></div>
                <div className="card-grid three">
                  <div className="card info"><b>How hard it is</b><small>Difficulty, your hands-on time, and any approval wait — kept separate.</small></div>
                  <div className="card info"><b>Who does what</b><small>Which steps your agent can prepare and where a person has to take over.</small></div>
                  <div className="card info"><b>Where it comes from</b><small>Official pages we read, with estimates and unknowns clearly labelled.</small></div>
                </div>
              </section>
            </>
          )}

          {running && (
            <div className="card working" aria-hidden="true">
              <LoaderCircle className="spin" />
              <b>Checking {running}</b>
              <span>Reading its public developer pages. This usually takes a few seconds.</span>
            </div>
          )}

          {error && !running && (
            <div className="alert" role="alert">
              <CircleAlert aria-hidden="true" />
              <div><b>We couldn’t finish that check</b><p>{error}</p></div>
              <button className="ghost" onClick={reset}>Start over</button>
            </div>
          )}

          {report && !running && (
            <section className="result" aria-label="Your result">
              <div className="result-bar">
                <button className="ghost" onClick={reset}>← Check another app</button>
                <button className="ghost accent" onClick={copyLink}>{copied === "done" ? <><Check aria-hidden="true" /> Link copied</> : <><Link2 aria-hidden="true" /> Copy shareable link</>}</button>
              </div>
              {copied === "failed" && <p className="muted" role="status">Couldn’t copy automatically — copy the address from your browser’s address bar.</p>}
              <div className="card result-card"><ReportView ref={headingRef} report={report} /></div>
            </section>
          )}
        </div>
      </main>

      <footer className="site-foot"><div className="container foot-inner"><span>Built for Composio</span><span>Public, first-party sources only</span></div></footer>
      {showSignIn && <SignInDialog google={session?.google ?? null} onClose={closeSignIn} />}
    </div>
  );
}
