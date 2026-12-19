import Link from "next/link";
import { Bench } from "~/app/_stage/bench";
import { Circuit } from "~/app/_stage/circuit";
import { WORK } from "~/lib/portfolio";

/** The main project: the agent at work, then the idea behind its gateway to play with. */
export function Pentas() {
  const work = WORK.find((w) => w.slug === "pentas-ai")!;
  return (
    <section className="pentas" id="pentas" aria-labelledby="pentas-title">
      <div className="section-head">
        <h2 id="pentas-title">Pentas AI</h2>
        <Link href="/projects/pentas-ai">See Pentas</Link>
      </div>
      <p className="pentas-line">{work.line}</p>
      <Bench />
      <Circuit />
    </section>
  );
}
