import { ImageResponse } from "next/og";
import { guideBySlug, guides } from "@/lib/guides";
import { shortEffort } from "@/lib/catalog";

export const alt = "AuthPilot OAuth setup guide";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamicParams = false;
export const generateStaticParams = () => guides.map((g) => ({ slug: g.slug }));

const tone = { Easy: "#8ed1a5", Moderate: "#e6c27f", Hard: "#f0a79f" } as const;

/** Link-preview card for a guide: what someone sees when a guide is shared in Slack, X or a chat. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const g = guideBySlug((await params).slug)!;
  const level = { Easy: 1, Moderate: 2, Hard: 3 }[g.difficulty];
  const waitText = shortEffort(g.wait);
  const wait = waitText.length > 92 ? `${waitText.slice(0, 90)}…` : waitText;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, background: "radial-gradient(circle at 20% 0%, #2a3514 0%, #090a0b 55%)", color: "#f2f4f4", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, fontWeight: 700 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: "#d8ff55", color: "#0b0c0d", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>A</div>
          AuthPilot
          {g.fieldTest ? <div style={{ marginLeft: 16, fontSize: 22, color: "#d8ff55", border: "2px solid #3c4725", borderRadius: 99, padding: "4px 16px" }}>{`Field-tested ${g.fieldTest.date}`}</div> : null}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          <div style={{ width: 120, height: 120, borderRadius: 28, background: g.accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48, fontWeight: 800, color: "#fff" }}>{g.initials}</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 76, fontWeight: 800, letterSpacing: -2 }}>{`${g.name} OAuth`}</div>
            <div style={{ fontSize: 30, color: "#9aa1a4" }}>{g.authType.length > 60 ? `${g.authType.slice(0, 58)}…` : g.authType}</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 20 }}>
          {[
            ["How hard", <div key="m" style={{ display: "flex", alignItems: "flex-end", gap: 6 }}>{[1, 2, 3].map((i) => <div key={i} style={{ width: 10, height: 10 + i * 8, borderRadius: 2, background: i <= level ? tone[g.difficulty] : "#2c3133" }} />)}<span style={{ marginLeft: 10, color: tone[g.difficulty] }}>{g.difficulty}</span></div>],
            ["Your effort", shortEffort(g.effort)],
            ["Approval wait", wait],
          ].map(([label, value]) => (
            <div key={String(label)} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8, padding: "22px 26px", border: "2px solid #26292b", borderRadius: 20, background: "#111314" }}>
              <div style={{ fontSize: 20, color: "#9aa1a4", textTransform: "uppercase", letterSpacing: 2 }}>{label}</div>
              <div style={{ fontSize: typeof value === "string" && value.length > 40 ? 23 : 30, fontWeight: 700, display: "flex", lineHeight: 1.3 }}>{value}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
