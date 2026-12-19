import "~/styles/globals.css";

import { type Metadata, type Viewport } from "next";

export const metadata: Metadata = {
  title: "Ali Abdullah — Founding Engineer, AI security",
  description:
    "Founding Engineer at VieroMind, building Pentas AI. I build things, break them, and argue about AI.",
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
