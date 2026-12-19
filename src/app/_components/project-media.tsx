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
  /* The inscription stands alone: RAF-SP holds staff records, so it shows no screens. */
  if (art?.layout === "word") return null;

  if (art) {
    return (
      <div className="shots shots-phones">
        {art.shots.map((shot) => (
          <Image
            key={shot.src}
            {...shot}
            sizes="(min-width: 1024px) 340px, 45vw"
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
