import "~/styles/globals.css";

import { type Metadata, type Viewport } from "next";

export const metadata: Metadata = {
  title: "Ali Abdullah — Software Engineer",
  description:
    "Software engineer in Multan, Pakistan. I build things, break them, and argue about AI.",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

export const viewport: Viewport = { themeColor: "#2a1826" };

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
