// Compact per-guide rows for the comparison page. Built on the server so the browser never loads the full library.
import type { Guide } from "./guide-types.ts";
import { composioShort } from "./composio-catalog.ts";

export type CompareRow = {
  slug: string; name: string; category: string; authType: string; difficulty: string; effort: string; wait: string;
  composio: string; fieldTested: boolean; facts: number;
  blockers: { title: string; quoted: boolean }[];
};

export const toCompareRow = (g: Guide): CompareRow => ({
  slug: g.slug, name: g.name, category: g.category, authType: g.authType, difficulty: g.difficulty, effort: g.effort, wait: g.wait,
  composio: composioShort[g.composio.kind], fieldTested: Boolean(g.fieldTest), facts: g.facts?.length ?? 0,
  blockers: g.blockers.map((b) => ({ title: b.title, quoted: Boolean(b.source) })),
});

/** Reads ?apps=a,b,c, keeps known slugs, drops duplicates, caps at `max`. */
export function parseSelection(query: string, known: readonly string[], max = 3): string[] {
  const raw = new URLSearchParams(query).get("apps") ?? "";
  const out: string[] = [];
  for (const s of raw.split(",").map((x) => x.trim().toLowerCase())) if (known.includes(s) && !out.includes(s) && out.length < max) out.push(s);
  return out;
}
