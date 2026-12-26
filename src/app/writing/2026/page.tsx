import Link from "next/link";
import { Shell } from "~/app/_components/shell";
import { FIVE_MODELS } from "~/lib/portfolio";
import { Picker } from "./picker";

const title = `${FIVE_MODELS.title} — Ali Abdullah`;
const cover = {
  url: "/2026/cover.jpg",
  width: 1200,
  height: 630,
  alt: "Five versions of Ali Abdullah's 2026, one from each AI model",
};

export const metadata = {
  title,
  description: FIVE_MODELS.lede,
  openGraph: {
    type: "article",
    siteName: "Ali Abdullah",
    title: FIVE_MODELS.title,
    description: FIVE_MODELS.lede,
    images: [cover],
  },
  twitter: { card: "summary_large_image", images: [cover] },
};

export default function FiveModelsPage() {
  return (
    <Shell agents={["claude", "codex"]}>
      <article className="article five">
        <header>
          <Link href="/writing">All writing</Link>
          <h1>{FIVE_MODELS.title}</h1>
          <p className="article-lede">{FIVE_MODELS.lede}</p>
          <p className="note">
            The pages are as the models made them. I only updated the links.
          </p>
        </header>
        <Picker />
      </article>
    </Shell>
  );
}
