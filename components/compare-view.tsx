"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { CompareRow } from "@/lib/compare";
import { parseSelection } from "@/lib/compare";

const FIELDS: [string, (r: CompareRow) => React.ReactNode][] = [
  ["Auth", (r) => r.authType],
  ["Difficulty", (r) => r.difficulty],
  ["Your effort", (r) => r.effort],
  ["Approval wait", (r) => r.wait],
  ["Composio", (r) => r.composio],
  ["Tested first-hand", (r) => (r.fieldTested ? "Yes, end to end" : "No")],
  ["Quoted key facts", (r) => (r.facts ? String(r.facts) : "None yet")],
  ["Blockers", (r) => r.blockers.length ? <ul className="compare-blockers">{r.blockers.map((b) => <li key={b.title}>{b.title} <span className={`tag ${b.quoted ? "verified" : ""}`}>{b.quoted ? "quoted" : "our note"}</span></li>)}</ul> : "None listed"],
];

export function CompareView({ rows }: { rows: CompareRow[] }) {
  const known = rows.map((r) => r.slug);
  const [picked, setPicked] = useState<string[]>([]);
  useEffect(() => { const s = parseSelection(window.location.search, known); queueMicrotask(() => setPicked(s.length ? s : ["google", "github"].filter((x) => known.includes(x)))); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (picked.length) window.history.replaceState(null, "", `?apps=${picked.join(",")}`); }, [picked]);
  const set = (i: number, slug: string) => setPicked((p) => { const n = [...p]; if (slug) n[i] = slug; else n.splice(i, 1); return n.filter((x, k) => n.indexOf(x) === k); });
  const chosen = picked.map((s) => rows.find((r) => r.slug === s)!).filter(Boolean);

  return (
    <main id="main" className="compare-page">
      <h1>Compare OAuth setups</h1>
      <p className="muted">Pick up to three apps. Every value comes from that app’s guide; open the guide for sources.</p>
      <div className="compare-pickers">
        {[0, 1, 2].map((i) => (i <= picked.length ? (
          <label key={i}>
            <span className="visually-hidden">App {i + 1}</span>
            <select value={picked[i] ?? ""} onChange={(e) => set(i, e.target.value)}>
              <option value="">{i < picked.length ? "Remove" : "Add an app…"}</option>
              {rows.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}
            </select>
          </label>
        ) : null))}
      </div>
      {chosen.length > 0 && (
        <div className="compare-scroll">
          <table className="compare-table">
            <thead><tr><th scope="col"><span className="visually-hidden">Field</span></th>{chosen.map((r) => <th scope="col" key={r.slug}><Link href={`/guides/${r.slug}`}>{r.name}</Link></th>)}</tr></thead>
            <tbody>{FIELDS.map(([label, get]) => <tr key={label}><th scope="row">{label}</th>{chosen.map((r) => <td key={r.slug}>{get(r)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
    </main>
  );
}
