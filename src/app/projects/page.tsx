import Link from "next/link";
import { JsonLd, breadcrumbs } from "~/app/_components/json-ld";
import { Shell } from "~/app/_components/shell";
import { Shot } from "~/app/_components/shot";
import { Hang } from "~/app/_stage/hang";
import { Smash } from "~/app/_stage/smash";
import {
  LINKS,
  SMALLER,
  VOLUNTEER_NOTE,
  VOLUNTEER_SLUG,
  WORK,
} from "~/lib/portfolio";
import { PAGE_SEO, pageMetadata } from "~/lib/seo";
import { getPublicProjects } from "~/server/public-cms";

export const preferredRegion = "bom1";
export const revalidate = 3600;

export const metadata = pageMetadata({
  title: PAGE_SEO.projects.title,
  description: PAGE_SEO.projects.description,
  path: PAGE_SEO.projects.path,
});

export default async function ProjectsPage() {
  const cms = await getPublicProjects();
  const cmsBySlug = new Map(cms.map((p) => [p.slug, p]));
  const known = new Set(WORK.map((w) => w.slug));
  const rows = [
    ...WORK.map((w) => {
      const shot = w.shots[0];
      const volunteer = w.slug === VOLUNTEER_SLUG;
      const image = volunteer
        ? undefined
        : (shot?.src ?? cmsBySlug.get(w.slug)?.image ?? undefined);
      return {
        slug: w.slug,
        title: w.title,
        line: w.line,
        note: w.context,
        image,
        alt: shot?.alt ?? w.title,
        w: shot?.w ?? 1600,
        h: shot?.h ?? 1000,
        tall: (shot?.h ?? 0) > (shot?.w ?? 0),
        live: volunteer ? undefined : w.live,
      };
    }),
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
          alt: `${p.title} screenshot`,
          w: 1600,
          h: 1000,
          tall: false,
          live: volunteer ? undefined : (p.liveUrl ?? undefined),
        };
      }),
  ];

  return (
    <Shell agents={["opencode", "antigravity"]}>
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: "Work", path: "/projects" },
        ])}
      />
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
                  <Shot
                    src={p.image}
                    alt=""
                    width={p.w}
                    height={p.h}
                    sizes="(max-width: 700px) 100vw, 50vw"
                    priority={i < 2}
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
