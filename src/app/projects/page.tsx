import Link from "next/link";
import { Shell } from "~/app/_components/shell";
import { Hang } from "~/app/_stage/hang";
import { Smash } from "~/app/_stage/smash";
import {
  LINKS,
  SMALLER,
  VOLUNTEER_NOTE,
  VOLUNTEER_SLUG,
  WORK,
} from "~/lib/portfolio";
import { getPublicProjects } from "~/server/public-cms";

export const preferredRegion = "bom1";
export const revalidate = 3600;

export const metadata = {
  title: "Work — Ali Abdullah",
  description:
    "Things Ali Abdullah has built: AI tools, security tools and a street you can click on.",
};

export default async function ProjectsPage() {
  const cms = await getPublicProjects();
  const known = new Set(WORK.map((w) => w.slug));
  const rows = [
    ...WORK.map((w) => ({
      slug: w.slug,
      title: w.title,
      line: w.line,
      note: w.context,
      image: w.shots[0]?.src,
      tall: (w.shots[0]?.h ?? 0) > (w.shots[0]?.w ?? 0),
      live: w.live,
    })),
    ...cms
      .filter((p) => !known.has(p.slug))
      .map((p) => {
        const volunteer = p.slug === VOLUNTEER_SLUG;
        return {
          slug: p.slug,
          title: p.title,
          line: p.lede || p.desc,
          note: volunteer ? VOLUNTEER_NOTE : undefined,
          image: volunteer ? undefined : (p.image ?? undefined),
          tall: false,
          live: volunteer ? undefined : (p.liveUrl ?? undefined),
        };
      }),
  ];

  return (
    <Shell agents={["opencode", "antigravity"]}>
      <Smash
        className="smash-page"
        lines={["Things", "I built."]}
        agents={["claude", "command", "kiro"]}
      />
      <section className="index" aria-label="Projects">
        {rows.map((p, i) => (
          <article className={p.image ? "row" : "row row-text"} key={p.slug}>
            {p.image && (
              <Hang strap={i % 2 ? 41 : 60}>
                <Link
                  href={`/projects/${p.slug}`}
                  className={p.tall ? "tall" : undefined}
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.image}
                    alt=""
                    loading={i > 1 ? "lazy" : undefined}
                    draggable={false}
                  />
                </Link>
              </Hang>
            )}
            <div className="hung-name">
              <h2>
                <Link href={`/projects/${p.slug}`}>{p.title}</Link>
              </h2>
              <p>{p.line}</p>
              {p.note && <p className="note">{p.note}</p>}
              {p.live && (
                <a href={p.live} target="_blank" rel="noopener noreferrer">
                  Open it<span className="sr-only">: {p.title}</span>
                </a>
              )}
            </div>
          </article>
        ))}
      </section>
      <section className="smaller">
        <h2>Smaller things</h2>
        <ul>
          {SMALLER.map((s) => (
            <li key={s.name}>
              <a href={s.href} target="_blank" rel="noopener noreferrer">
                <b>{s.name}</b>
                <span>{s.what}</span>
              </a>
            </li>
          ))}
        </ul>
        <a
          className="go"
          href={LINKS.github}
          target="_blank"
          rel="noopener noreferrer"
        >
          The rest is on GitHub
        </a>
      </section>
    </Shell>
  );
}
