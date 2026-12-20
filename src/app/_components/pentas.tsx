import localFont from "next/font/local";
import Link from "next/link";
import { Bench, Kit } from "~/app/_stage/bench";
import { Circuit } from "~/app/_stage/circuit";
import { WORK } from "~/lib/portfolio";

// Pentas has its own brand, so its section brings its own type.
const archivo = localFont({
  src: "../../fonts/archivo.woff2",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  variable: "--archivo",
  preload: false,
});
const jetbrains = localFont({
  src: "../../fonts/jetbrains.woff2",
  weight: "100 800",
  variable: "--jetbrains",
  preload: false,
});

/** The main project: the agent at work, then the idea behind its gateway to play with. */
export function Pentas() {
  const work = WORK.find((w) => w.slug === "pentas-ai")!;
  return (
    <section
      className={`pentas ${archivo.variable} ${jetbrains.variable}`}
      id="pentas"
      aria-labelledby="pentas-title"
    >
      <div className="section-head">
        <h2 id="pentas-title">
          <i aria-hidden="true" />
          Pentas AI
        </h2>
        <Link href="/projects/pentas-ai">See Pentas</Link>
      </div>
      <p className="pentas-line">{work.line}</p>
      <Bench />
      <Kit />
      <Circuit />
    </section>
  );
}
