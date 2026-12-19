import Image from "next/image";
import Link from "next/link";
import { plateBuilds } from "./builds";
import { Plate } from "./plate";
import { getProjectArt } from "./project-art";
import { ProjectMedia } from "./project-media";

interface LeadProject {
  slug: string;
  title: string;
  desc: string;
  year: string;
  stack: string[];
  image: string | null;
  liveUrl: string | null;
}

/** The lead project comes from the CMS because it has a write-up. The rest link straight to the live app. */
export function Work({ lead }: { lead?: LeadProject }) {
  const art = lead && getProjectArt(lead.slug);

  return (
    <section id="work" aria-label="Projects">
      {lead && (
        <Plate
          tone="cobalt"
          title={lead.title}
          desc={lead.desc}
          word={art?.word}
          gloss={art?.gloss}
          facts={`${lead.year}. Built with ${lead.stack.join(", ")}.`}
          actions={
            <>
              <Link className="button" href={`/projects/${lead.slug}`}>
                Read the write-up
              </Link>
              {lead.liveUrl && (
                <a className="button button-quiet" href={lead.liveUrl}>
                  Open the app
                </a>
              )}
            </>
          }
          media={
            <ProjectMedia
              slug={lead.slug}
              title={lead.title}
              image={lead.image}
            />
          }
        />
      )}
      {plateBuilds.map((build, index) => (
        <Plate
          key={build.title}
          tone={index % 2 === 0 ? "turquoise" : "glaze"}
          title={build.title}
          desc={build.desc}
          word={build.word}
          gloss={build.gloss}
          actions={
            <>
              <a className="button" href={build.href}>
                {build.linkLabel}
              </a>
              <a className="button button-quiet" href={build.source}>
                View the source
              </a>
            </>
          }
          media={
            build.shot && (
              <div className="shots">
                <Image
                  {...build.shot}
                  className="cover"
                  sizes="(min-width: 1024px) 720px, 92vw"
                />
              </div>
            )
          }
        />
      ))}
    </section>
  );
}
