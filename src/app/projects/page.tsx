import Link from "next/link";
import { Contact } from "~/app/_components/contact";
import { getProjectArt } from "~/app/_components/project-art";
import { Cartouche } from "~/app/_components/cartouche";
import { Site } from "~/app/_components/site";
import { getPublicProjects } from "~/server/public-cms";

export const preferredRegion = "bom1";
export const revalidate = 3600;

export const metadata = {
  title: "Projects — Ali Abdullah",
};

export default async function ProjectsPage() {
  const projects = await getPublicProjects();

  return (
    <Site>
      <main id="main">
        <header className="page-head wrap">
          <h1>Things I&apos;ve built, broken, and shipped.</h1>
          <p>
            An archive of projects: client work, side experiments, and things
            made just to learn. Newest first.
          </p>
        </header>

        <ul className="project-list wrap">
          {projects.map((p) => {
            const art = getProjectArt(p.slug);
            return (
              <li key={p.slug}>
                <Link href={`/projects/${p.slug}`}>
                  <div className="project-picture">
                    {p.image && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={p.image} alt="" loading="lazy" />
                    )}
                  </div>
                  <div className="project-summary">
                    {art && <Cartouche word={art.word} />}
                    <h2>{p.title}</h2>
                    <p>{p.desc}</p>
                    <p className="project-facts">
                      {p.year}, {p.category}. Built with{" "}
                      {(p.stack as unknown as string[]).join(", ")}.
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        {projects.length === 0 && (
          <p className="wrap empty">No projects published yet.</p>
        )}
      </main>
      <Contact />
    </Site>
  );
}
