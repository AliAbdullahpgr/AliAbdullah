import Link from "next/link";
import { Contact } from "~/app/_components/contact";
import { BuildGrid } from "~/app/_components/build-grid";
import { moreBuilds, plateBuilds } from "~/app/_components/builds";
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
            Side experiments, hackathon builds, and things made just to learn.
          </p>
        </header>

        <ul className="project-list wrap">
          {projects.map((p) => {
            const art = getProjectArt(p.slug);
            return (
              <li key={p.slug}>
                <Link href={`/projects/${p.slug}`}>
                  <div className="project-picture">
                    {art?.layout === "word" ? (
                      <Cartouche word={art.word} />
                    ) : p.image && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={p.image} alt="" loading="lazy" />
                    )}
                  </div>
                  <div className="project-summary">
                    {art && art.layout !== "word" && <Cartouche word={art.word} />}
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
        <section className="more-builds">
          <div className="wrap">
            <h2>Live apps and tools</h2>
            <BuildGrid builds={[...plateBuilds, ...moreBuilds]} />
          </div>
        </section>
      </main>
      <Contact />
    </Site>
  );
}
