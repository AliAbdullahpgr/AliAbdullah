import Image from "next/image";
import { getProjectArt } from "./project-art";
import { ScoreCalculator } from "./score-calculator";

interface ProjectMediaProps {
  slug: string;
  title: string;
  image: string | null;
}

export function ProjectMedia({ slug, title, image }: ProjectMediaProps) {
  const art = getProjectArt(slug);

  if (art?.layout === "score") return <ScoreCalculator />;

  if (art) {
    return (
      <div className={`shots shots-${art.layout}`}>
        {art.shots.map((shot) => (
          <Image
            key={shot.src}
            {...shot}
            sizes={
              art.layout === "phones"
                ? "(min-width: 1024px) 340px, 45vw"
                : "(min-width: 1024px) 760px, 92vw"
            }
          />
        ))}
      </div>
    );
  }

  if (!image) return null;

  return (
    /* CMS covers can come from any host, so they bypass next/image. */
    /* eslint-disable-next-line @next/next/no-img-element */
    <img className="cover" src={image} alt={`${title} screenshot`} />
  );
}
