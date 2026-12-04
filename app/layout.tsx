import type { Metadata } from "next";
import "./globals.css";
import "./composio.css";
import "./launch.css";

export const metadata: Metadata = {
  title: "AuthPilot — OAuth onboarding intelligence",
  description: "From integration discovery to production readiness.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
