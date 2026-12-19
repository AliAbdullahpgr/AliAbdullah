import "~/styles/globals.css";
import "~/styles/site.css";

import { type Metadata } from "next";
import {
  Familjen_Grotesk,
  Instrument_Sans,
  Noto_Nastaliq_Urdu,
} from "next/font/google";

const display = Familjen_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
});
const text = Instrument_Sans({ subsets: ["latin"], variable: "--font-text" });
const nastaliq = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  variable: "--font-nastaliq",
});

const title = "Ali Abdullah — Software Engineer";
const description =
  "Software Engineer in Multan, Pakistan. Building systems with design and purpose.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${text.variable} ${nastaliq.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
