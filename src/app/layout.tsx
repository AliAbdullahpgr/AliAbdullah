import "~/styles/globals.css";

import { type Metadata, type Viewport } from "next";
import { SITE_URL } from "~/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Ali Abdullah — Founding Engineer, AI security",
  description:
    "Founding Engineer at VieroMind, building Pentas AI. I build things, break them, and argue about AI.",
  // Resolves against each page's own path.
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: "Ali Abdullah", locale: "en_US" },
  twitter: { card: "summary_large_image" },
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

export const viewport: Viewport = { themeColor: "#111111" };

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
