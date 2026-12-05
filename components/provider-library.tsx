"use client";
import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import { categories, type Category } from "@/lib/guide-types";
import { shortEffort, type GuideCard } from "@/lib/catalog";
import { Meter } from "./meter";
import { AppIcon } from "@/components/app-icon";

const COMPACT = 8;

export function ProviderLibrary({ cards: guides }: { cards: readonly GuideCard[] }) {
  const anchors = guides.filter((g) => g.tier === "anchor").length;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "All">("All");
  const [expanded, setExpanded] = useState(false);
  const inputId = useId();

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return guides.filter((g) => (category === "All" || g.category === category) && (!q || `${g.name} ${g.slug} ${g.aliases.join(" ")} ${g.hosts.join(" ")} ${g.category}`.toLowerCase().includes(q)));
  }, [guides, query, category]);

  const filtering = Boolean(query.trim()) || category !== "All";
  const compact = !expanded && !filtering;

  return (
    <section aria-labelledby="library-title" className="library reveal">
      <div className="section-title">
        <h2 id="library-title">{guides.length} provider guides</h2>
        <p>{anchors} deep guides with several setup paths, {guides.length - anchors} starter guides built on official docs. Starter-guide cards show how many of their blockers are quoted from the docs.</p>
      </div>

      <div className="library-tools">
        <div className="filter-box">
          <Search aria-hidden="true" />
          <label className="visually-hidden" htmlFor={inputId}>Filter providers</label>
          <input id={inputId} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter providers…" autoComplete="off" />
        </div>
        <div className="cats" role="radiogroup" aria-label="Filter by category">
          {(["All", ...categories] as const).map((c) => (
            <button key={c} role="radio" aria-checked={category === c} className="chip small" onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>
      </div>

      <p className="visually-hidden" role="status" aria-live="polite">{matches.length} providers shown</p>

      {matches.length === 0 ? (
        <p className="card muted pad-card">No provider matches that filter. Use the box above to check any app live.</p>
      ) : compact ? (
        <div className="card-grid stagger">
          {matches.slice(0, COMPACT).map((g) => (
            <Link key={g.slug} className="card app-card spot" href={`/guides/${g.slug}`}>
              <span className="card-top">
                <AppIcon slug={g.slug} initials={g.initials} accent={g.accent} />
                <Meter value={g.difficulty} />
              </span>
              <b>{g.name}</b>
              <small>{g.summary}</small>
              <span className="card-foot"><span>{g.fieldTested ? "Field-tested" : g.tier === "anchor" ? "Deep guide" : <span title={`${g.quoted} of ${g.blockerCount} blockers quoted from official docs; the rest are unconfirmed notes`}>Starter · {g.quoted}/{g.blockerCount} sourced</span>} · {shortEffort(g.effort)}</span> <ChevronRight aria-hidden="true" /></span>
            </Link>
          ))}
        </div>
      ) : (
        <ul className="provider-rows">
          {matches.map((g) => (
            <li key={g.slug}>
              <Link href={`/guides/${g.slug}`}>
                <AppIcon slug={g.slug} initials={g.initials} accent={g.accent} size="small" />
                <span className="row-text"><b>{g.name}{g.tier === "anchor" && <em>Deep</em>}{g.fieldTested && <em>Tested</em>}</b><small>{g.category} · {g.tier === "concise" ? `${g.quoted}/${g.blockerCount} blockers sourced` : g.authType}</small></span>
                <Meter value={g.difficulty} bare />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {!filtering && (
        <div className="library-more">
          <button className="ghost accent" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
            {expanded ? "Show fewer providers" : `View all ${guides.length} providers`}
          </button>
        </div>
      )}
    </section>
  );
}
