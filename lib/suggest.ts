import { guides, type Guide } from "./guides.ts";

const norm = (v: string) => v.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/?#]/)[0];

/**
 * Library guides that match what someone is typing, best first.
 * Rank: exact name/alias/slug → name starts with → a word or alias starts with → host starts with → contains.
 */
export function suggest(query: string, limit = 6): Guide[] {
  const q = norm(query);
  if (q.length < 1) return [];
  const scored: { g: Guide; score: number }[] = [];
  for (const g of guides) {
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
