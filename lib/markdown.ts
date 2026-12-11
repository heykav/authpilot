// Plain-Markdown versions of guides and live reports: for pasting into an issue, a PR, a chat, or an agent's context.
import type { Guide } from "./guide-types.ts";
import type { Report } from "./research.ts";
import { composioShort, COMPOSIO_CHECKED } from "./composio-catalog.ts";
import { KEY_FACTS_CHECKED } from "./key-facts.ts";

export const SITE = "https://authpilot.krishnaanubhav.com";

const statusText = { verified: "official source", unverified: "official link, not machine-checked", estimated: "AuthPilot estimate", tested: "tested by AuthPilot" } as const;
const list = (items: string[]) => items.map((i) => `- ${i}`).join("\n");

export function guideToMarkdown(g: Guide): string {
  const out: string[] = [
    `# ${g.name} OAuth setup guide`,
    `${g.summary}`,
    `Source: ${SITE}/guides/${g.slug} · ${g.tier === "anchor" ? "Deep guide" : "Starter guide"} · ${g.category}`,
    `## At a glance`,
    list([
      `**How hard:** ${g.difficulty}`,
      `**Your active effort:** ${g.effort}`,
      `**Wait for approval:** ${g.wait}`,
      `**Sign-in method:** ${g.authType}`,
      `**In Composio’s catalog (${COMPOSIO_CHECKED}):** ${composioShort[g.composio.kind]}`,
    ]),
    `**Recommended start:** ${g.decision}`,
    `## Setup paths`,
    g.scopeNote,
  ];
  for (const p of g.paths) {
    out.push(`### ${p.label}\n_${p.when}_\n\n${p.steps.map((s, i) => `${i + 1}. ${s.text}${s.human ? " — **you do this**" : " — an agent can prepare or check this"}`).join("\n")}`);
  }
  if (g.facts) out.push(`## Key facts from the docs`, g.facts.map((f) => `- **${f.topic}:** “${f.quote}” — [${new URL(f.url).hostname}](${f.url}), read ${f.retrieved ?? KEY_FACTS_CHECKED}`).join("\n"));
  out.push(`## What usually goes wrong`, g.blockers.map((b) => `- **${b.title}.** ${b.detail} → ${b.action}${b.source ? `\n  > “${b.source.quote}” — [${new URL(b.source.url).hostname}](${b.source.url})` : g.tier === "concise" ? " _(AuthPilot note, not confirmed in the docs)_" : ""}`).join("\n"));
  if (g.fieldTest) {
    const t = g.fieldTest;
    out.push(
      `## Field test (${t.date})`,
      `**Goal:** ${t.goal}`,
      `**Outcome:** ${t.outcome}`,
      `**The agent did:**\n${list(t.agentDid)}`,
      `**A person had to:**\n${list(t.humanDid)}`,
      `**What we saw:**\n${list(t.observations.map((o) => `${o.kind === "worked" ? "✅" : o.kind === "blocker" ? "⛔" : "⚠️"} ${o.text}`))}`,
    );
  }
  out.push(`## Sources and confidence`, list(g.evidence.map((e) => `${e.claim} — ${e.url ? `[${e.source}](${e.url})` : e.source} (${statusText[e.status]})`)));
  return out.join("\n\n") + "\n";
}

export function reportToMarkdown(r: Report): string {
  const host = new URL(r.target).hostname.replace(/^www\./, "");
  const out: string[] = [
    `# ${r.name} — OAuth readiness check`,
    `Live check of ${host} on ${r.investigatedAt.slice(0, 10)}. Re-run: ${SITE}/?investigate=${encodeURIComponent(r.target)}`,
    r.found,
    `## At a glance`,
    list([
      `**How hard:** ${r.difficulty.value} (${r.difficulty.label})`,
      `**Your active effort:** ${r.effort.value} (${r.effort.label})`,
      `**Wait for approval:** ${r.wait.value}${r.wait.quote ? ` — “${r.wait.quote}”` : ""}`,
    ]),
    `## What to do next`,
    r.next.map((s, i) => `${i + 1}. ${s}`).join("\n"),
  ];
  if (r.nuances.length) out.push(`## Requirements and nuances (quoted from the docs)`, list(r.nuances.map((n) => `${n.blocker ? "⛔" : "•"} **${n.topic}:** “${n.quote}” — ${n.url}`)));
  out.push(
    `## What the agent tried`,
    list(r.trace.map((t) => `${t.found ? "✅" : "❌"} ${t.step}${t.url ? ` — ${t.url}` : ""}`)),
    `## What you’ll need to do`,
    list(r.youDo),
    `## Sources`,
    r.sources.length ? list(r.sources.map((s) => `[${s.label}](${s.url})${s.mentions.length ? ` — mentions ${s.mentions.join(", ")}` : ""}`)) : "No pages with sign-in instructions were found.",
    `_Estimates are AuthPilot’s judgement, not the provider’s promise. Quotes are copied word for word from the linked pages._`,
  );
  return out.join("\n\n") + "\n";
}
