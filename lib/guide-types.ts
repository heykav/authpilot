// "verified"   = we fetched the official page live and it discusses authorization (page-level check, not a claim-by-claim audit).
// "unverified" = official URL we could not machine-check (blocked, JavaScript-only page, or timed out).
// "estimated"  = an AuthPilot judgment. "tested" is reserved for behaviour we have exercised ourselves.
export type EvidenceStatus = "verified" | "unverified" | "estimated" | "tested";
export type Evidence = { claim: string; source: string; url?: string; status: EvidenceStatus };
import type { ComposioStatus } from "./composio-catalog.ts";

export type Difficulty = "Easy" | "Moderate" | "Hard";
/** A blocker with `source` is backed by a verbatim sentence from that official page; one without is an AuthPilot note. */
export type Blocker = { title: string; detail: string; action: string; source?: { url: string; quote: string } };
export type Step = { text: string; human?: boolean };
export type Category = "Productivity" | "CRM & Sales" | "Developer" | "Communication" | "Support" | "Marketing" | "Finance" | "Commerce" | "Cloud & Data" | "HR";
export const categories: Category[] = ["Productivity", "CRM & Sales", "Developer", "Communication", "Support", "Marketing", "Finance", "Commerce", "Cloud & Data", "HR"];

/** A setup we actually ran end to end. Observations are first-hand; nothing here is inferred from docs. */
export type FieldTest = {
  date: string;
  goal: string;
  outcome: string;
  agentDid: string[];
  humanDid: string[];
  observations: { kind: "worked" | "nuance" | "blocker"; text: string }[];
};

export type Guide = {
  fieldTest?: FieldTest;
  slug: string; name: string; domain: string; hosts: string[]; aliases: string[]; accent: string; initials: string;
  /** "anchor" = deep guide with several branches and claim-level evidence; "concise" = short guide built on official docs, with per-blocker provenance. */
  tier: "anchor" | "concise";
  category: Category;
  authType: string;
  difficulty: Difficulty; effort: string; wait: string;
  /** What Composio’s toolkit catalog says (see lib/composio-catalog.ts). `managed` mirrors composio.kind === "managed". */
  composio: ComposioStatus;
  managed: boolean; decision: string; summary: string; scopeNote: string;
  paths: { label: string; when: string; steps: Step[] }[];
  blockers: Blocker[];
  /** Verbatim sentences from the provider's OAuth docs (lib/key-facts.ts). */
  facts?: { topic: string; quote: string; url: string; retrieved?: string }[];
  evidence: Evidence[];
};
