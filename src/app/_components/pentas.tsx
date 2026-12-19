import { Archivo, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import { Bench, Kit } from "~/app/_stage/bench";
import { Circuit } from "~/app/_stage/circuit";
import { WORK } from "~/lib/portfolio";

// Pentas has its own brand, so its section brings its own type.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--archivo",
  preload: false,
});
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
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
