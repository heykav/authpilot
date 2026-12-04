import { ImageResponse } from "next/og";
import { guides } from "@/lib/guides";

export const alt = "AuthPilot — OAuth setup guides for AI agents";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  const tested = guides.filter((g) => g.fieldTest).map((g) => g.name).join(" · ");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "radial-gradient(circle at 50% 0%, #2a3514 0%, #090a0b 60%)", color: "#f2f4f4", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: "#d8ff55", color: "#0b0c0d", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26 }}>A</div>
          AuthPilot
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 92, letterSpacing: -3 }}>Connect <span style={{ color: "#d8ff55", marginLeft: 24 }}>any app.</span></div>
          <div style={{ fontSize: 34, color: "#9aa1a4" }}>OAuth setup guides for AI agents: steps, approval waits and blockers — with sources.</div>
        </div>
        <div style={{ display: "flex", gap: 40, fontSize: 28, color: "#9aa1a4" }}>
          <div style={{ display: "flex" }}>{`${guides.length} provider guides`}</div>
          <div style={{ display: "flex" }}>{`Field-tested: ${tested}`}</div>
          <div style={{ display: "flex" }}>Live check for any app</div>
        </div>
      </div>
    ),
    size,
  );
}
