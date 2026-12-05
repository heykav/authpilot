import type { Metadata, Viewport } from "next";
import "./globals.css";
import { MotionLayer } from "@/components/motion";

const title = "AuthPilot: what it takes to connect an app with OAuth";
const description = "Type an app or paste its website to get a plain-language OAuth setup guide: difficulty, hands-on effort, approval waits, and what you or your AI agent must do.";

export const metadata: Metadata = {
  // Domain configured as the Worker custom-domain route in wrangler.toml.
  metadataBase: new URL("https://authpilot.krishnaanubhav.com"),
  title: { default: title, template: "%s" },
  description,
  applicationName: "AuthPilot",
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.svg" },
  robots: { index: true, follow: true },
  openGraph: { type: "website", siteName: "AuthPilot", title, description, url: "/" },
  twitter: { card: "summary_large_image", title, description },
};
export const viewport: Viewport = { colorScheme: "dark", themeColor: "#090a0b" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Before first paint: mark JS (so reveal-on-scroll can start hidden) unless the user prefers reduced motion. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add(matchMedia('(prefers-reduced-motion: reduce)').matches?'still':'js');if(/[?&](investigate|signin)=/.test(location.search))document.documentElement.classList.add('legacy')" }} />
      </head>
      <body>
        {children}
        <MotionLayer />
      </body>
    </html>
  );
}
