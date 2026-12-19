import Link from "next/link";
import { notFound } from "next/navigation";
import { Cartouche } from "~/app/_components/cartouche";
import { Contact } from "~/app/_components/contact";
import { Markdown } from "~/app/_components/markdown";
import { PageContents } from "~/app/_components/page-contents";
import { getProjectArt } from "~/app/_components/project-art";
import { ProjectMedia } from "~/app/_components/project-media";
import { Site } from "~/app/_components/site";
import {
  getPublicProjectBySlug,
  getPublicProjects,
} from "~/server/public-cms";

export const preferredRegion = "bom1";
export const revalidate = 86400;

export async function generateStaticParams() {
  const projects = await getPublicProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getPublicProjectBySlug(slug);
  if (!project) return { title: "Not Found" };
  return {
    title: `${project.title} — Ali Abdullah`,
    description: project.desc,
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, projects] = await Promise.all([
    getPublicProjectBySlug(slug),
    getPublicProjects(),
  ]);
  if (!project) notFound();

  const art = getProjectArt(slug);
  const position = projects.findIndex((p) => p.slug === slug);
  const next = projects[(position + 1) % projects.length];
  const sections = project.sections ?? [];

  return (
    <Site>
      <main id="main">
        <header className="project-head">
          <div className="wrap plate-grid">
            <div className="plate-text">
              {art && <Cartouche word={art.word} />}
              <h1>{project.title}</h1>
              <p>{project.lede}</p>
              {art && <p className="gloss">{art.gloss}</p>}
              <div className="actions">
                {project.liveUrl && (
                  <a
                    className="button"
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open the app
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    className="button button-quiet"
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View the source
                  </a>
                )}
              </div>
            </div>
            <ProjectMedia
              slug={project.slug}
              title={project.title}
              image={project.image}
            />
          </div>
        </header>

        <dl className="project-meta wrap">
          <div>
            <dt>Year</dt>
            <dd>{project.year}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{project.status}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{project.role}</dd>
          </div>
          <div>
            <dt>Stack</dt>
            <dd>{(project.stack as unknown as string[]).join(", ")}</dd>
          </div>
        </dl>

        {sections.length > 0 && (
          <div className="reading wrap">
            <PageContents />
            <div className="prose">
              {sections.map((section) => (
                <section key={section.id}>
                  <h2>{section.heading}</h2>
                  <Markdown>{section.content}</Markdown>
                </section>
              ))}
            </div>
          </div>
        )}

        {next && next.slug !== slug && (
          <Link className="next-project" href={`/projects/${next.slug}`}>
            <span className="wrap">
              <span>Next project</span>
              <strong>{next.title}</strong>
            </span>
          </Link>
        )}
      </main>
      <Contact />
    </Site>
  );
}
