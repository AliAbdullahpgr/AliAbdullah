import dynamic from "next/dynamic";
import Link from "next/link";
import { Shot } from "~/app/_components/shot";
import { Hang } from "~/app/_stage/hang";
import { WORK, type Work } from "~/lib/portfolio";

const Fake = dynamic(() => import("~/app/_stage/fake").then((mod) => mod.Fake));

const pick = (slug: string) => WORK.find((w) => w.slug === slug)!;

function Name({ work }: { work: Work }) {
  return (
    <div className="hung-name">
      <h3>
        <Link href={`/projects/${work.slug}`}>{work.title}</Link>
      </h3>
      <p>{work.line}</p>
      {work.live && (
        <a href={work.live} target="_blank" rel="noopener noreferrer">
          Open it<span className="sr-only">: {work.title}</span>
        </a>
      )}
    </div>
  );
}

function Hung({
  slug,
  strap,
  className,
}: {
  slug: string;
  strap: number;
  className: string;
}) {
  const work = pick(slug);
  return (
    <article className={`hung ${className}`}>
      <Hang strap={strap}>
        <Link
          href={`/projects/${slug}`}
          className="hung-shots"
          tabIndex={-1}
          aria-hidden="true"
        >
          {work.shots.map((s) => (
            <Shot
              key={s.src}
              src={s.src}
              alt=""
              width={s.w}
              height={s.h}
              sizes="(max-width: 700px) 100vw, 50vw"
            />
          ))}
        </Link>
      </Hang>
      <Name work={work} />
    </article>
  );
}

export function WorkWall() {
  const reviewer = pick("claude-code-commit-reviewer");
  return (
    <section className="wall" aria-labelledby="work">
      <h2 id="work" className="sr-only">
        Work
      </h2>
      <Hung slug="code-muhafiz" strap={90} className="hung-left" />
      <Hung slug="bas-click-karo" strap={90} className="hung-right" />
      <Fake />
      <Hung slug="maslasolve" strap={90} className="hung-phones" />
      <Hung slug="nsct-prompt-practice" strap={90} className="hung-side" />
      <Hung slug="spherex-drift" strap={90} className="hung-left" />
      <Hung slug="skillweave" strap={90} className="hung-right" />
      <article className="typed">
        <p className="typed-cmd">review_claude_code --staged</p>
        <Name work={reviewer} />
      </article>
      <Link className="go" href="/projects">
        All projects
      </Link>
    </section>
  );
}
