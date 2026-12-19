import "~/styles/site.css";
import { Playfair_Display } from "next/font/google";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Nav } from "./nav";
import { Footer } from "./footer";
import type { AgentId } from "~/app/_stage/agents";

const block = localFont({
  src: "../../fonts/anybody.woff2",
  weight: "100 900",
  variable: "--block",
  declarations: [{ prop: "font-stretch", value: "50% 150%" }],
});
const text = localFont({
  src: "../../fonts/schibsted.woff2",
  weight: "400 900",
  variable: "--text",
});

/** The face of @ali.breaks.ai, for accents. */
const brand = Playfair_Display({
  subsets: ["latin"],
  style: "italic",
  weight: ["700", "900"],
  variable: "--brand",
});

/** Every public page. The dashboard keeps its own look from globals.css. */
export function Shell({
  children,
  agents,
}: {
  children: ReactNode;
  agents?: AgentId[];
}) {
  return (
    <div className={`site ${block.variable} ${text.variable} ${brand.variable}`}>
      <Nav />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer agents={agents} />
    </div>
  );
}
