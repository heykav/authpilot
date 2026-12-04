// Data-free helpers shared by server and browser. Nothing here imports the guide library, so client components can use it
// without shipping all 100 guides: the browser gets a small `GuideCard` list from the server instead.
import type { Category, Guide } from "./guide-types.ts";

/** The few fields the home page, search suggestions and related links need. */
export type GuideCard = Pick<Guide, "slug" | "name" | "aliases" | "hosts" | "tier" | "category" | "difficulty" | "effort" | "summary" | "accent" | "initials" | "authType" | "managed"> & { fieldTested: boolean };
export type Matchable = Pick<Guide, "slug" | "name" | "aliases" | "hosts"> & { tier?: Guide["tier"] };

export const toCard = (g: Guide): GuideCard => ({
  slug: g.slug, name: g.name, aliases: g.aliases, hosts: g.hosts, tier: g.tier, category: g.category, difficulty: g.difficulty,
  effort: g.effort, summary: g.summary, accent: g.accent, initials: g.initials, authType: g.authType, managed: g.managed, fieldTested: Boolean(g.fieldTest),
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
