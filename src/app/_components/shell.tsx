import "~/styles/site.css";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Nav } from "./nav";
import { Footer } from "./footer";
import type { AgentId } from "~/app/_stage/agents";

const block = localFont({
  src: "../../fonts/anybody.woff2",
  weight: "100 900",
  variable: "--block",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "50% 150%" }],
});
const text = localFont({
  src: "../../fonts/schibsted.woff2",
  weight: "400 900",
  variable: "--text",
  display: "swap",
});

/** The face of @ali.breaks.ai, for accents. */
const brand = localFont({
  src: "../../fonts/playfair-italic.woff2",
  style: "italic",
  weight: "400 900",
  variable: "--brand",
  display: "swap",
});

/** Every public page. The dashboard keeps its own look from globals.css. */
export function Shell({
  children,
  agents,
  full = false,
}: {
  children: ReactNode;
  agents?: AgentId[];
  /** One screen tall with no footer, for a page whose content scrolls itself. */
  full?: boolean;
}) {
  return (
    <div
      className={`site ${full ? "site-full" : ""} ${block.variable} ${text.variable} ${brand.variable}`}
    >
      <Nav />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      {!full && <Footer agents={agents} />}
    </div>
  );
}
