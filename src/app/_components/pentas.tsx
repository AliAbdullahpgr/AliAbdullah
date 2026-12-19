import Link from "next/link";
import { Circuit } from "~/app/_stage/circuit";
import { Hang } from "~/app/_stage/hang";
import { WORK } from "~/lib/portfolio";

/** The main project, with the idea behind it to play with underneath. */
export function Pentas() {
  const work = WORK.find((w) => w.slug === "pentas-ai")!;
  const shot = work.shots[0]!;
  return (
    <section className="pentas" aria-labelledby="pentas">
      <div className="pentas-top">
        <div>
          <p className="note">{work.context}</p>
          <h2 id="pentas">
            Pentas <em>AI</em>
          </h2>
          <p>{work.line}</p>
          <Link className="go" href="/projects/pentas-ai">
            How it works
          </Link>
        </div>
        <Hang strap={90}>
          <Link href="/projects/pentas-ai" tabIndex={-1} aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={shot.src}
              alt=""
              width={shot.w}
              height={shot.h}
              draggable={false}
            />
          </Link>
        </Hang>
      </div>
      <Circuit />
    </section>
  );
}
