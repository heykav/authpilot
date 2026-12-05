"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, CircleAlert, FileText, Link2, LoaderCircle } from "lucide-react";
import { liveExamples, resolveQuery, type GuideCard } from "@/lib/catalog";
import { portalFor } from "@/lib/portals";
import type { Report } from "@/lib/research";
import { reportToMarkdown } from "@/lib/markdown";
import { Brand } from "./brand";
import { CountUp, useTypewriter } from "./motion";
import { ProviderLibrary } from "./provider-library";
import { ReportView } from "./report-view";
import { SearchBox } from "./search-box";
import { AppIcon } from "@/components/app-icon";
import { SiteFooter } from "./site-footer";
import { SignInDialog, type GoogleStatus } from "./sign-in-dialog";

type Session = { authenticated: boolean; email?: string | null; google: GoogleStatus };

const TYPED = ["Zoom", "HubSpot", "calendly.com", "Linear", "https://webflow.com", "Salesforce"];
// What the investigator does, in order. Shown while a check runs as a description of the work, not as a progress report.
const AGENT_STEPS = ["Open the website", "Find the developer docs", "Read how apps sign in", "Look for review and approval rules", "Quote requirements word for word", "Cross-check with AI"];
const delay = (n: number) => ({ "--d": n }) as CSSProperties;

export default function AuthPilot({ cards, quoted }: { cards: readonly GuideCard[]; quoted: { sourced: number; total: number } }) {
  const managed = cards.filter((g) => g.managed).length;
  const deep = cards.filter((g) => g.tier === "anchor").length;
  const knownGuidePath = useCallback((v: string | null | undefined) => { const r = resolveQuery(cards, v); return r.kind === "guide" ? `/guides/${r.guide.slug}` : undefined; }, [cards]);
  const router = useRouter();
  const [target, setTarget] = useState("");
  const [running, setRunning] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<"done" | "md" | "failed" | null>(null);
  const [showSignIn, setShowSignIn] = useState(false);
  // "Meta" means several apps; "Slak" is probably Slack. Ask before running a live check on the literal text.
  const [choice, setChoice] = useState<{ query: string; kind: "choose" | "typo"; options: GuideCard[] } | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const latest = useRef(0);
  const booted = useRef(false);
  const placeholder = useTypewriter(TYPED, "Zoom, Calendly, or https://example.com");

  useEffect(() => {
    fetch("/api/session").then((r) => r.json()).then(setSession).catch(() => setSession({ authenticated: false, google: { available: false, reason: "not-configured" } }));
  }, []);
  useEffect(() => { if (report) headingRef.current?.focus(); }, [report]);
  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setStepIndex((i) => Math.min(i + 1, AGENT_STEPS.length - 1)), 1700);
    return () => window.clearInterval(t);
  }, [running]);

  // Authentication only ever comes from the server session. Nothing in the browser can mark a visitor as signed in.
  const authenticated = session?.authenticated === true;

  const check = useCallback(async (value: string, shared: boolean, literal = false) => {
    setChoice(null);
    const r = portalFor(value) ? ({ kind: "none" } as const) : resolveQuery(cards, value);
    if (r.kind === "guide") { router.push(`/guides/${r.guide.slug}`); return; }
    if (r.kind === "choose" || (r.kind === "typo" && !literal && !shared)) { setChoice({ query: value, kind: r.kind, options: r.options }); return; }
    const id = ++latest.current;
    setRunning(value); setStepIndex(0); setReport(null); setError(null); setCopied(null);
    try {
      const res = await fetch("/api/research", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ target: value, live: true }) });
      const data = await res.json().catch(() => ({}));
      if (id !== latest.current) return;
      // The server's daily cap is the only limit. Offer sign-in when it is reached and Google sign-in works.
      if (res.status === 401 && data.signIn && session?.google.available) { setShowSignIn(true); throw new Error(data.error); }
      if (data.kind === "guide" && typeof data.slug === "string") { router.push(`/guides/${data.slug}`); return; }
      if (!res.ok) throw new Error(data.error || (res.status === 429 ? "Too many checks in a minute. Please wait a moment and try again." : "Something went wrong. Please try again."));
      setReport(data as Report);
      history.replaceState(null, "", `/?investigate=${encodeURIComponent((data as Report).target)}`);
    } catch (e) {
      if (id === latest.current) setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      if (id === latest.current) setRunning(null);
    }
  }, [cards, session, router]);

  // A shared link reruns that target's public-page check. Live checks need a signed-in session, so a signed-out visitor is asked to sign in first.
  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    const params = new URLSearchParams(location.search);
    const signin = params.get("signin");
    if (signin) {
      history.replaceState(null, "", "/");
      document.documentElement.classList.remove("legacy");
      queueMicrotask(() => setError(signin === "failed" ? "Google sign-in didn’t complete. Please try again." : "Google sign-in isn’t available right now."));
      return;
    }
    const shared = params.get("investigate");
    if (!shared) { document.documentElement.classList.remove("legacy"); return; }
    const known = knownGuidePath(shared);
    if (known) { router.replace(known); return; }
    queueMicrotask(() => { setTarget(shared); void check(shared, true); document.documentElement.classList.remove("legacy"); });
  }, [check, router, knownGuidePath]);

  const submit = (value = target) => {
    const query = value.trim();
    if (query.length < 2 || running) return;
    void check(query, false);
  };
  const reset = () => { latest.current++; setReport(null); setError(null); setTarget(""); setRunning(null); history.replaceState(null, "", "/"); };
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(location.href); setCopied("done"); } catch { setCopied("failed"); }
  };
  const copyMd = async () => {
    if (!report) return;
    try { await navigator.clipboard.writeText(reportToMarkdown(report)); setCopied("md"); } catch { setCopied("failed"); }
  };
  const signOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    setSession((s) => (s ? { ...s, authenticated: false, email: null } : s));
  };
  const closeSignIn = useCallback(() => setShowSignIn(false), []);
  useEffect(() => { if (copied !== "done" && copied !== "md") return; const t = window.setTimeout(() => setCopied(null), 2400); return () => window.clearTimeout(t); }, [copied]);

  const showHome = !report && !running && !error;
  const status = running ? `Checking ${running}…` : report ? `Result ready for ${report.name}.` : error ?? "";

  return (
    <div className="shell">
      <header className="site-nav">
        <div className="site-nav-inner">
          <Link href="/" className="brand-link" aria-label="AuthPilot home" onClick={reset}><Brand /></Link>
          <div className="nav-right">
            {authenticated && session?.email && (
              <>
                <span className="who" title={session.email}>{session.email}</span>
                <button className="ghost" onClick={signOut}>Sign out</button>
              </>
            )}
            <span className="free-note">Free to use</span>
          </div>
        </div>
      </header>

      <main>
        <section className={`hero${showHome ? "" : " compact"}`} aria-labelledby="page-title">
          <div className="hero-bg" aria-hidden="true"><div className="aurora"><i /><i /><i /></div><div className="grid-bg" /></div>
          <div className="container hero-inner">
            <p className="eyebrow rise" style={delay(0)}><span className="dot" aria-hidden="true" /> OAuth setup guides for AI agents</p>
            <h1 id="page-title" className="rise" style={delay(1)}>See what it takes to <span className="shine">connect an app.</span></h1>
            <p className="sub rise" style={delay(2)}>Type an app. Get the steps, the wait and what will block you, with sources.</p>

            <SearchBox cards={cards} value={target} onChange={setTarget} onSubmit={(v) => submit(v)} running={Boolean(running)} placeholder={placeholder} style={delay(3)} />

            {choice && (
              <div className="choice pop" role="group" aria-label={choice.kind === "choose" ? `“${choice.query}” could mean several apps` : "Did you mean"}>
                <span>{choice.kind === "choose" ? <>“{choice.query}” could mean:</> : "Did you mean"}</span>
                {choice.options.map((g) => <Link key={g.slug} className="chip pick" href={`/guides/${g.slug}`}><AppIcon slug={g.slug} initials={g.initials} accent={g.accent} />{g.name}</Link>)}
                {choice.kind === "typo" && <button className="ghost" onClick={() => void check(choice.query, false, true)}>No — check “{choice.query}” live</button>}
              </div>
            )}

            <div className="try rise" style={delay(4)} aria-labelledby="live-title">
              <span id="live-title">Try a live check:</span>
              {liveExamples.map((ex) => <button key={ex.label} className="chip" disabled={Boolean(running)} onClick={() => { setTarget(ex.label); submit(ex.target); }}>{ex.label}</button>)}
            </div>
            {session && !authenticated && <p className="live-note rise" style={delay(5)}>Library guides open instantly. Live checks of other apps need a free Google sign-in.</p>}
            <p className="visually-hidden" role="status" aria-live="polite">{status}</p>
          </div>
        </section>

        <div className={`container page${showHome ? "" : " tight"}`}>
          {showHome && (
            <>
              <dl className="strip">
                <div><dt>Provider guides</dt><dd><CountUp to={cards.length} /></dd></div>
                <div><dt>Deep, multi-path guides</dt><dd><CountUp to={deep} /></dd></div>
                <div><dt>With Composio-managed OAuth</dt><dd><CountUp to={managed} /></dd></div>
                <div><dt>Starter-guide blockers quoted from the docs</dt><dd><CountUp to={quoted.sourced} /><small> / {quoted.total}</small></dd></div>
              </dl>

              <ProviderLibrary cards={cards} />

              <section aria-labelledby="how-title" className="reveal">
                <div className="section-title"><h2 id="how-title">How OAuth apps fit together</h2><p>Why setup can take an hour or six weeks</p></div>
                <ol className="flow">
                  <li className="spot"><span>1</span><b>Provider OAuth app</b><small>Registered once with the provider: client ID, secret, consent screen, scopes. Some providers review it before strangers can use it.</small></li>
                  <li className="spot"><span>2</span><b>Your integration</b><small>The auth config your agent uses — Composio’s managed app, or your own when you need your brand, scopes or quota.</small></li>
                  <li className="spot"><span>3</span><b>Each user’s connection</b><small>Every user approves access once and gets their own tokens. Their company admin may need to approve first.</small></li>
                </ol>
              </section>
            </>
          )}

          {running && (
            <div className="card working pop" aria-hidden="true">
              <div className="scanner"><LoaderCircle className="spin" /></div>
              <b>Checking {running}</b>
              <ol className="agent-steps">
                {AGENT_STEPS.map((s, i) => <li key={s} className={i < stepIndex ? "past" : i === stepIndex ? "now" : ""}>{s}</li>)}
              </ol>
              <span className="muted">Usually 5–20 seconds. Quoted requirements link to their page; estimates are labelled.</span>
            </div>
          )}

          {error && !running && (
            <div className="alert pop" role="alert">
              <CircleAlert aria-hidden="true" />
              <div><b>We couldn’t finish that check</b><p>{error}</p></div>
              <button className="ghost" onClick={reset}>Start over</button>
            </div>
          )}

          {report && !running && (
            <section className="result" aria-label="Your result">
              <div className="result-bar">
                <button className="ghost" onClick={reset}>← Check another app</button>
                <div className="nav-actions">
                  <button className="ghost" onClick={copyMd}>{copied === "md" ? <><Check aria-hidden="true" /> Markdown copied</> : <><FileText aria-hidden="true" /> Copy Markdown</>}</button>
                  <button className="ghost accent" onClick={copyLink}>{copied === "done" ? <><Check aria-hidden="true" /> Link copied</> : <><Link2 aria-hidden="true" /> Copy link</>}</button>
                </div>
              </div>
              {copied === "failed" && <p className="muted" role="status">Couldn’t copy automatically — copy the address from your browser’s address bar.</p>}
              <div className="card result-card pop"><ReportView ref={headingRef} report={report} /></div>
            </section>
          )}
        </div>
      </main>

      <SiteFooter />
      {showSignIn && <SignInDialog google={session?.google ?? null} onClose={closeSignIn} />}
    </div>
  );
}
