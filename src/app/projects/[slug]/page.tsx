import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "~/app/_components/markdown";
import { Shell } from "~/app/_components/shell";
import { Hang } from "~/app/_stage/hang";
import { Smash } from "~/app/_stage/smash";
import {
  VOLUNTEER_NOTE,
  VOLUNTEER_SLUG,
  WORK,
  type Work,
} from "~/lib/portfolio";
import { getPublicProjectBySlug, getPublicProjects } from "~/server/public-cms";

export const preferredRegion = "bom1";
export const revalidate = 86400;

type Params = { params: Promise<{ slug: string }> };

interface View extends Omit<Work, "shots"> {
  shots: { src: string; alt: string; w?: number; h?: number }[];
}

/** The CMS wins on text and links; local screenshots and notes fill the gaps. */
async function load(slug: string): Promise<View | null> {
  const local = WORK.find((w) => w.slug === slug);
  const cms = await getPublicProjectBySlug(slug);
  if (!cms) return local ?? null;
  const volunteer = slug === VOLUNTEER_SLUG;
  // Only the short summary: the long sections describe the live system.
  const sections = (volunteer ? [] : (cms.sections ?? [])).map((s) => ({
    heading: s.heading,
    text: s.content,
  }));
  return {
    slug,
    title: cms.title,
    line: local?.line ?? cms.lede,
    context: volunteer ? VOLUNTEER_NOTE : local?.context,
    body: [
      { heading: "What it does", text: cms.desc },
      ...(sections.length ? sections : (local?.body.slice(1) ?? [])),
    ],
    stack: cms.stack as unknown as string[],
    live: volunteer ? undefined : (cms.liveUrl ?? local?.live),
    repo: volunteer ? undefined : (cms.githubUrl ?? local?.repo),
    shots: volunteer
      ? []
      : (local?.shots ??
        (cms.image
          ? [{ src: cms.image, alt: `${cms.title} screenshot` }]
          : [])),
  };
}

async function order() {
  const cms = await getPublicProjects();
  const local = new Set(WORK.map((w) => w.slug));
  return [
    ...WORK.map((w) => ({ slug: w.slug, title: w.title })),
    ...cms
      .filter((p) => !local.has(p.slug))
      .map((p) => ({ slug: p.slug, title: p.title })),
  ];
}

export async function generateStaticParams() {
  return (await order()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Params) {
  const project = await load((await params).slug);
  if (!project) return { title: "Not found" };
  return {
    title: `${project.title} — Ali Abdullah`,
    description: project.line,
  };
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const project = await load(slug);
  if (!project) notFound();
  const all = await order();
  const next = all[(all.findIndex((p) => p.slug === slug) + 1) % all.length]!;
  const tall =
    project.shots.length > 1 &&
    project.shots.every((s) => (s.h ?? 0) > (s.w ?? 0));
  const words = project.title.split(" ");
  const longest = Math.max(...words.map((w) => w.length), 1);

  return (
    <Shell agents={["command", "claude"]}>
      <Smash
        className={`smash-page ${longest > 7 ? "smash-long" : ""}`}
        longest={longest}
        lines={words}
        agents={["codex", "antigravity"]}
      />
      <section className="project">
        <div className="project-top">
          <p className="project-line">{project.line}</p>
          <div className="project-links">
            {project.live && (
              <a
                className="go"
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open it
              </a>
            )}
            {project.repo && (
              <a
                className="go go-line"
                href={project.repo}
                target="_blank"
                rel="noopener noreferrer"
              >
                Code
              </a>
            )}
          </div>
        </div>
        {tall ? (
          <Hang strap={50} className="two">
            {project.shots.map((s) => (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                key={s.src}
                src={s.src}
                alt={s.alt}
                width={s.w}
                height={s.h}
                draggable={false}
              />
            ))}
          </Hang>
        ) : (
          <div className="project-shots">
            {project.shots.map((s) => (
              <Hang strap={50} key={s.src}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.src}
                  alt={s.alt}
                  width={s.w}
                  height={s.h}
                  draggable={false}
                />
              </Hang>
            ))}
          </div>
        )}
        <div className="project-body">
          {project.context && <p className="note">{project.context}</p>}
          {project.body.map((b) => (
            <section key={b.heading}>
              <h2>{b.heading}</h2>
              <Markdown base={project.repo}>{b.text}</Markdown>
            </section>
          ))}
          <p className="stack">{project.stack.join(", ")}</p>
        </div>
      </section>
      <Link className="next" href={`/projects/${next.slug}`}>
        <span>Next</span>
        <b>{next.title}</b>
      </Link>
    </Shell>
  );
}
