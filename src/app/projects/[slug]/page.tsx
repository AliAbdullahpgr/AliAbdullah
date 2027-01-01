import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd, breadcrumbs } from "~/app/_components/json-ld";
import { Markdown } from "~/app/_components/markdown";
import { Shell } from "~/app/_components/shell";
import { Shot } from "~/app/_components/shot";
import { Hang } from "~/app/_stage/hang";
import { Smash } from "~/app/_stage/smash";
import {
  VOLUNTEER_NOTE,
  VOLUNTEER_SLUG,
  WORK,
  type Work,
} from "~/lib/portfolio";
import { PROJECT_SEO, pageMetadata, seoDescription, seoTitle } from "~/lib/seo";
import { SITE_URL } from "~/lib/site";
import { getPublicProjectBySlug, getPublicProjects } from "~/server/public-cms";

export const preferredRegion = "bom1";
export const revalidate = 86400;

type Params = { params: Promise<{ slug: string }> };

interface PageShot {
  src: string;
  alt: string;
  w?: number;
  h?: number;
}

interface View extends Omit<Work, "shots" | "gallery"> {
  shots: PageShot[];
  gallery: PageShot[];
}

/**
 * Local README detail wins where it exists; the CMS fills in screenshots and
 * carries projects that only live there.
 */
async function load(slug: string): Promise<View | null> {
  const local = WORK.find((w) => w.slug === slug);
  const cms = await getPublicProjectBySlug(slug);
  if (local) {
    const volunteer = slug === VOLUNTEER_SLUG;
    const cmsShot = cms?.image
      ? { src: cms.image, alt: `${local.title} screenshot` }
      : null;
    const shots = local.shots.length ? local.shots : cmsShot ? [cmsShot] : [];
    const gallery: PageShot[] = [...(local.gallery ?? [])];
    if (
      cmsShot &&
      local.shots.length &&
      ![...shots, ...gallery].some((s) => s.src === cmsShot.src)
    ) {
      gallery.push(cmsShot);
    }
    return {
      ...local,
      context: volunteer ? VOLUNTEER_NOTE : local.context,
      shots: volunteer ? [] : shots,
      gallery: volunteer ? [] : gallery,
      live: volunteer ? undefined : (local.live ?? cms?.liveUrl ?? undefined),
      repo: volunteer ? undefined : (local.repo ?? cms?.githubUrl ?? undefined),
    };
  }
  if (!cms) return null;
  const volunteer = slug === VOLUNTEER_SLUG;
  // Only the short summary: the long sections describe the live system.
  const sections = (volunteer ? [] : (cms.sections ?? [])).map((s) => ({
    heading: s.heading,
    text: s.content,
  }));
  return {
    slug,
    title: cms.title,
    line: cms.lede,
    context: volunteer ? VOLUNTEER_NOTE : undefined,
    body: [
      { heading: "What it does", text: cms.desc },
      ...(sections.length ? sections : []),
    ],
    stack: cms.stack as unknown as string[],
    live: volunteer ? undefined : (cms.liveUrl ?? undefined),
    repo: volunteer ? undefined : (cms.githubUrl ?? undefined),
    shots: volunteer
      ? []
      : cms.image
        ? [{ src: cms.image, alt: `${cms.title} screenshot` }]
        : [],
    gallery: [],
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
  const slug = (await params).slug;
  const project = await load(slug);
  if (!project) return { title: "Not found", robots: { index: false } };
  const known = PROJECT_SEO[slug];
  const image = project.shots[0]
    ? {
        url: project.shots[0].src,
        width: project.shots[0].w,
        height: project.shots[0].h,
        alt: project.shots[0].alt,
      }
    : undefined;
  return pageMetadata({
    title: known?.title ?? seoTitle(project.title, "project"),
    description:
      known?.description ??
      seoDescription(
        project.line,
        project.context,
        project.body[0]?.text,
        project.title,
      ),
    path: `/projects/${slug}`,
    image,
  });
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
  const image = project.shots[0]?.src
    ? `${project.shots[0].src.startsWith("http") ? "" : SITE_URL}${project.shots[0].src}`
    : undefined;

  return (
    <Shell agents={["command", "claude"]}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareSourceCode",
          name: project.title,
          description: project.line,
          url: `${SITE_URL}/projects/${slug}`,
          image,
          author: {
            "@type": "Person",
            name: "Ali Abdullah",
            url: `${SITE_URL}/`,
          },
          codeRepository: project.repo,
          programmingLanguage: project.stack,
        }}
      />
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: "Work", path: "/projects" },
          { name: project.title, path: `/projects/${slug}` },
        ])}
      />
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
              <Shot
                key={s.src}
                src={s.src}
                alt={s.alt}
                width={s.w ?? 780}
                height={s.h ?? 1500}
                sizes="(max-width: 700px) 100vw, 40vw"
              />
            ))}
          </Hang>
        ) : (
          <div className="project-shots">
            {project.shots.map((s, i) => (
              <Hang strap={50} key={s.src}>
                <Shot
                  src={s.src}
                  alt={s.alt}
                  width={s.w ?? 1600}
                  height={s.h ?? 1000}
                  sizes="(max-width: 700px) 100vw, 80vw"
                  priority={i === 0}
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
          <p>
            <Link href="/projects">All projects</Link>
            {" · "}
            <Link href="/writing">Writing</Link>
          </p>
        </div>
        {project.gallery.length > 0 && (
          <section className="project-gallery" aria-label="Screenshots">
            <h2>Screenshots</h2>
            <div className="project-gallery-grid">
              {project.gallery.map((s) => (
                <figure key={s.src}>
                  <Shot
                    src={s.src}
                    alt={s.alt}
                    width={s.w ?? 1600}
                    height={s.h ?? 1000}
                    sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 520px"
                  />
                </figure>
              ))}
            </div>
          </section>
        )}
      </section>
      <Link className="next" href={`/projects/${next.slug}`}>
        <span>Next</span>
        <b>{next.title}</b>
      </Link>
    </Shell>
  );
}
