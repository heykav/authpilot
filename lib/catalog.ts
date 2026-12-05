// Data-free helpers shared by server and browser. Nothing here imports the guide library, so client components can use it
// without shipping every guide: the browser gets a small `GuideCard` list from the server instead.
import type { Category, Guide } from "./guide-types.ts";

/** The few fields the home page, search suggestions and related links need. */
export type GuideCard = Pick<Guide, "slug" | "name" | "aliases" | "hosts" | "tier" | "category" | "difficulty" | "effort" | "summary" | "accent" | "initials" | "authType" | "managed"> & { fieldTested: boolean; quoted: number; blockerCount: number };
export type Matchable = Pick<Guide, "slug" | "name" | "aliases" | "hosts"> & { tier?: Guide["tier"] };

export const toCard = (g: Guide): GuideCard => ({
  slug: g.slug, name: g.name, aliases: g.aliases, hosts: g.hosts, tier: g.tier, category: g.category, difficulty: g.difficulty,
  effort: g.effort, summary: g.summary, accent: g.accent, initials: g.initials, authType: g.authType, managed: g.managed, fieldTested: Boolean(g.fieldTest),
  quoted: g.blockers.filter((b) => b.source).length, blockerCount: g.blockers.length,
});

/** Live-check chips: apps deliberately NOT in the library, each with an explicit canonical site so a bare name is never guessed. */
export const liveExamples = [
  { label: "Calendly", target: "https://calendly.com" },
  { label: "Webflow", target: "https://webflow.com" },
  { label: "Eventbrite", target: "https://www.eventbrite.com" },
] as const;

const clean = (value: string) =>
  value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/?#]/)[0].replace(/\s+/g, " ");

/** Matches an app name, alias, or a website on one of the guide's own domains. Anything else is "not in the library". */
export function matchGuide<T extends Matchable>(list: readonly T[], query: string | null | undefined): T | undefined {
  const q = query ? clean(query) : "";
  if (!q) return undefined;
  return list.find((g) => {
    if (q === g.slug || q === g.name.toLowerCase() || g.aliases.includes(q)) return true;
    return q.includes(".") && g.hosts.some((host) => q === host || q.endsWith(`.${host}`));
  });
}

/** Names that mean more than one library app. They never auto-open a guide; the user picks. */
export const AMBIGUOUS: Record<string, readonly string[]> = {
  meta: ["facebook", "whatsapp"],
  amazon: ["amazon-seller", "aws"],
  "microsoft teams": ["microsoft"],
  teams: ["microsoft", "webex"],
};

/** Damerau–Levenshtein distance (adjacent swaps count as one edit), capped for speed. */
export function editDistance(a: string, b: string, cap = 3): number {
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}

export type Resolution<T> =
  | { kind: "guide"; guide: T }
  | { kind: "choose"; options: T[] }   // the name means several apps ("Meta")
  | { kind: "typo"; options: T[] }     // close to a library app ("Slak")
  | { kind: "none" };

/** What a query means: one guide, a choice between guides, a likely typo, or nothing in the library. */
export function resolveQuery<T extends Matchable>(list: readonly T[], query: string | null | undefined): Resolution<T> {
  const q = query ? clean(query) : "";
  if (!q) return { kind: "none" };
  const amb = AMBIGUOUS[q];
  if (amb) {
    const options = amb.map((s) => list.find((g) => g.slug === s)).filter((g): g is T => Boolean(g));
    if (options.length === 1) return { kind: "guide", guide: options[0] };
    if (options.length > 1) return { kind: "choose", options };
  }
  const exact = matchGuide(list, q);
  if (exact) return { kind: "guide", guide: exact };
  // Typos only for bare names: "slak" → Slack. A dotted host or a long phrase is taken literally.
  if (q.length < 4 || q.includes(".") || q.split(" ").length > 3) return { kind: "none" };
  const max = q.length <= 5 ? 1 : 2;
  const close = list
    .map((g) => ({ g, d: Math.min(...[g.name.toLowerCase(), g.slug, ...g.aliases].map((n) => editDistance(q, n, max))) }))
    .filter((x) => x.d <= max && x.g.name[0].toLowerCase() === q[0])
    .sort((a, b) => a.d - b.d || a.g.name.localeCompare(b.g.name))
    .slice(0, 3)
    .map((x) => x.g);
  return close.length ? { kind: "typo", options: close } : { kind: "none" };
}

/**
 * Library guides that match what someone is typing, best first.
 * Rank: exact name/alias/slug → name starts with → a word or alias starts with → host starts with → contains.
 */
export function suggestFrom<T extends Matchable>(list: readonly T[], query: string, limit = 6): T[] {
  const q = clean(query);
  if (q.length < 1) return [];
  const scored: { g: T; score: number }[] = [];
  for (const g of list) {
    const name = g.name.toLowerCase();
    const names = [name, g.slug, ...g.aliases];
    let score = 0;
    if (names.includes(q)) score = 100;
    else if (name.startsWith(q)) score = 80;
    else if (names.some((n) => n.startsWith(q) || n.split(/[\s-]+/).some((w) => w.startsWith(q)))) score = 60;
    else if (g.hosts.some((h) => h.startsWith(q) || q.endsWith(h))) score = 50;
    else if (q.length >= 3 && names.some((n) => n.includes(q))) score = 20;
    if (score) scored.push({ g, score: score + (g.tier === "anchor" ? 2 : 0) });
  }
  return scored.sort((a, b) => b.score - a.score || a.g.name.localeCompare(b.g.name)).slice(0, limit).map((s) => s.g);
}

/** What the search box lists: prefix matches, or, when there are none, the same typo fixes the API gives ("spotfiy" → Spotify). */
export function suggestWithTypos<T extends Matchable>(list: readonly T[], query: string, limit = 5): { matches: T[]; guessed: boolean } {
  const direct = suggestFrom(list, query, limit);
  if (direct.length) return { matches: direct, guessed: false };
  const r = resolveQuery(list, query);
  return r.kind === "typo" ? { matches: r.options, guessed: true } : { matches: [], guessed: false };
}

/** "15 min (basic sign-in, tested) to 3 hours" → "15 min to 3 hours" for tight spaces. */
export const shortEffort = (effort: string) => effort.replace(/\s*\([^)]*\)/g, "").replace(/\s{2,}/g, " ").trim();

/** Difficulty on a 1–3 scale for meters. Library and live reports use different words. */
export const difficultyLevel = (d: string): 0 | 1 | 2 | 3 =>
  ({ low: 1, easy: 1, medium: 2, moderate: 2, high: 3, hard: 3 } as Record<string, 1 | 2 | 3>)[d.toLowerCase()] ?? 0;

/** Same-category guides for "related" links, deep and field-tested first. */
export const relatedTo = (list: readonly GuideCard[], slug: string, category: Category, limit = 4) =>
  list.filter((g) => g.category === category && g.slug !== slug)
    .sort((a, b) => Number(b.fieldTested) - Number(a.fieldTested) || Number(b.tier === "anchor") - Number(a.tier === "anchor") || a.name.localeCompare(b.name))
    .slice(0, limit);
