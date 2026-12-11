import type { Metadata } from "next";
import { guides } from "@/lib/guides";
import { toCompareRow } from "@/lib/compare";
import { CompareView } from "@/components/compare-view";

export const metadata: Metadata = {
  title: "Compare OAuth setups | AuthPilot",
  description: "Put up to three apps side by side: difficulty, effort, approval wait, blockers and Composio status.",
  alternates: { canonical: "/compare" },
};

export default function Compare() {
  const rows = [...guides].sort((a, b) => a.name.localeCompare(b.name)).map(toCompareRow);
  return <CompareView rows={rows} />;
}
