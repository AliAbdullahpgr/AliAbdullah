import Link from "next/link";
import { Circuit } from "~/app/_stage/circuit";
import { Replay } from "~/app/_stage/replay";
import { WORK } from "~/lib/portfolio";

/** The main project: a real run to replay, then the idea behind it to play with. */
export function Pentas() {
  const work = WORK.find((w) => w.slug === "pentas-ai")!;
  return (
    <section className="pentas" id="pentas" aria-labelledby="pentas-title">
      <div className="pentas-top">
        <div>
          <p className="note">My main project</p>
          <h2 id="pentas-title">Pentas AI</h2>
          <p className="pentas-line">{work.line}</p>
          <Link className="go" href="/projects/pentas-ai">
            See Pentas
          </Link>
        </div>
        <Replay />
      </div>
      <Circuit />
    </section>
  );
}
