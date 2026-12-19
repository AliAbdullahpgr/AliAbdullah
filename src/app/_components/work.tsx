import Link from "next/link";
import { Cartouche } from "./cartouche";
import { getProjectArt } from "./project-art";
import { ProjectMedia } from "./project-media";

interface WorkProject {
  slug: string;
  title: string;
  desc: string;
  year: string;
  stack: string[];
  image: string | null;
  liveUrl: string | null;
}

const PLATES = ["cobalt", "turquoise", "glaze"] as const;

export function Work({ projects }: { projects: WorkProject[] }) {
  return (
    <section id="work" aria-label="Projects">
      {projects.map((project, index) => {
        const art = getProjectArt(project.slug);
        return (
          <article
            className={`plate plate-${PLATES[index % PLATES.length]}`}
            key={project.slug}
          >
            <div className="wrap plate-grid">
              <div className="plate-text">
                {art && <Cartouche word={art.word} />}
                <h2>{project.title}</h2>
                <p>{project.desc}</p>
                {art && <p className="gloss">{art.gloss}</p>}
                <p className="plate-facts">
                  {project.year}. Built with {project.stack.join(", ")}.
                </p>
                <div className="actions">
                  <Link
                    className="button"
                    href={`/projects/${project.slug}`}
                  >
                    Read the write-up
                  </Link>
                  {project.liveUrl && (
                    <a
                      className="button button-quiet"
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open the app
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
          </article>
        );
      })}
    </section>
  );
}
