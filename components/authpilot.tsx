"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, CircleAlert, FileText, Link2, LoaderCircle, Search } from "lucide-react";
import { knownGuidePath, liveExamples } from "@/lib/guides";
import { shouldGate } from "@/lib/gate";
import { FREE_RUN_KEY, store } from "@/lib/browser-store";
import type { Report } from "@/lib/research";
import { reportToMarkdown } from "@/lib/markdown";
import { Brand } from "./brand";
import { ProviderLibrary } from "./provider-library";
import { ReportView } from "./report-view";
import { SignInDialog, type GoogleStatus } from "./sign-in-dialog";

type Session = { authenticated: boolean; email?: string | null; google: GoogleStatus };

export default function AuthPilot() {
  const router = useRouter();
  const [target, setTarget] = useState("");
  const [running, setRunning] = useState<string | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<"done" | "md" | "failed" | null>(null);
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
    const known = knownGuidePath(value);
    if (known) { router.push(known); return; }
    const used = store.get(FREE_RUN_KEY);
    if (shouldGate({ shared, authenticated, googleAvailable: session?.google.available === true, used, value })) {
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
  }, [authenticated, session, router]);

  // A shared link reruns that target's public-page check once. It never counts as the visitor's free check.
  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    const params = new URLSearchParams(location.search);
    const signin = params.get("signin");
    if (signin) {
      history.replaceState(null, "", "/");
      queueMicrotask(() => setError(signin === "failed" ? "Google sign-in didn’t complete. Please try again." : "Google sign-in isn’t available right now."));
      return;
    }
    const shared = params.get("investigate");
    if (!shared) return;
    const known = knownGuidePath(shared);
    if (known) { router.replace(known); return; }
    queueMicrotask(() => { setTarget(shared); void check(shared, true); });
  }, [check, router]);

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

  const showHome = !report && !running && !error;
  const status = running ? `Checking ${running}…` : report ? `Result ready for ${report.name}.` : error ?? "";

  return (
    <div className="shell">
      <header className="site-nav">
        <div className="site-nav-inner">
          <Link href="/" className="brand-link" aria-label="AuthPilot home"><Brand /></Link>
          <div className="nav-right">
            {authenticated && session?.email && (
              <>
                <span className="who" title={session.email}>{session.email}</span>
                <button className="ghost" onClick={signOut}>Sign out</button>
              </>
            )}
            <span className="free-note">Free forever</span>
          </div>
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
              <input id="app-input" autoFocus autoComplete="off" spellCheck={false} value={target} onChange={(e) => setTarget(e.target.value)} placeholder="Zoom, Calendly, or https://example.com" />
              <button className="primary" type="submit" disabled={Boolean(running) || target.trim().length < 2}>
                {running ? <><LoaderCircle className="spin" aria-hidden="true" /> Checking</> : <>Get the guide <ArrowRight aria-hidden="true" /></>}
              </button>
            </form>

            <div className="try" aria-labelledby="live-title">
              <span id="live-title">Try an example:</span>
              {liveExamples.map((ex) => <button key={ex.label} className="chip" disabled={Boolean(running)} onClick={() => { setTarget(ex.label); submit(ex.target); }}>{ex.label}</button>)}
            </div>
            <p className="visually-hidden" role="status" aria-live="polite">{status}</p>
          </div>
        </section>

        <div className={`container page${showHome ? "" : " tight"}`}>
          {showHome && (
            <>
              <ProviderLibrary />

              <section aria-labelledby="how-title">
                <div className="section-title"><h2 id="how-title">How OAuth apps fit together</h2><p>Why setup can take an hour or six weeks</p></div>
                <ol className="flow">
                  <li><span>1</span><b>Provider OAuth app</b><small>Registered once with the provider: client ID and secret, consent screen, scopes. Some providers review it before strangers can use it.</small></li>
                  <li><span>2</span><b>Your integration</b><small>The auth config your agent uses. It points at Composio’s managed app, or at your own app when you need your brand, scopes or quota.</small></li>
                  <li><span>3</span><b>Each user’s connection</b><small>Every end user approves access once and gets their own tokens. Admins at the user’s company may need to approve first.</small></li>
                </ol>
              </section>

              <section aria-labelledby="what-title">
                <div className="section-title"><h2 id="what-title">What every guide tells you</h2></div>
                <div className="card-grid four">
                  <div className="card info"><b>How hard it is</b><small>Difficulty, your hands-on time, and any approval wait — kept separate.</small></div>
                  <div className="card info"><b>Who does what</b><small>Which steps an agent can do and where a person has to take over.</small></div>
                  <div className="card info"><b>What can block you</b><small>Admin approval, review, security assessments — quoted from the docs where we found them.</small></div>
                  <div className="card info"><b>How sure we are</b><small>Every claim is labelled: tested by us, from an official source, or our estimate.</small></div>
                </div>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- plain links to API/text routes, not pages */}
                <p className="muted for-agents">For agents: <a href="/llms.txt">/llms.txt</a> · <a href="/api/guides">/api/guides</a> (JSON) · each guide as Markdown at <code>/api/guides/&lt;app&gt;/markdown</code>.</p>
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
                <div className="nav-actions">
                <button className="ghost" onClick={copyMd}>{copied === "md" ? <><Check aria-hidden="true" /> Markdown copied</> : <><FileText aria-hidden="true" /> Copy as Markdown</>}</button>
                <button className="ghost accent" onClick={copyLink}>{copied === "done" ? <><Check aria-hidden="true" /> Link copied</> : <><Link2 aria-hidden="true" /> Copy shareable link</>}</button>
                </div>
              </div>
              {copied === "failed" && <p className="muted" role="status">Couldn’t copy automatically — copy the address from your browser’s address bar.</p>}
              <div className="card result-card"><ReportView ref={headingRef} report={report} /></div>
            </section>
          )}
        </div>
      </main>

      <footer className="site-foot"><div className="container foot-inner"><span>Built for Composio · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></span><span>Public, first-party sources only</span></div></footer>
      {showSignIn && <SignInDialog google={session?.google ?? null} onClose={closeSignIn} />}
    </div>
  );
}
