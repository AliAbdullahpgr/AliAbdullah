import "~/styles/globals.css";

import { type Metadata, type Viewport } from "next";
import { HOME_DESCRIPTION, HOME_TITLE, SITE_NAME } from "~/lib/seo";
import { SITE_URL } from "~/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
  },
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
