import { Cartouche } from "./cartouche";

interface PlateProps {
  tone: "cobalt" | "turquoise" | "glaze";
  title: string;
  desc: string;
  word?: string;
  gloss?: string;
  facts?: string;
  actions: React.ReactNode;
  media: React.ReactNode;
}

export function Plate({
  tone,
  title,
  desc,
  word,
  gloss,
  facts,
  actions,
  media,
}: PlateProps) {
  return (
    <article className={`plate plate-${tone}`}>
      <div className="wrap plate-grid">
        <div className="plate-text">
          {word && <Cartouche word={word} />}
          <h2>{title}</h2>
          <p>{desc}</p>
          {gloss && <p className="gloss">{gloss}</p>}
          {facts && <p>{facts}</p>}
          <div className="actions">{actions}</div>
        </div>
        {media}
      </div>
    </article>
  );
}
