import { ArticleList, PostRow } from "~/app/_components/posts";
import { Shell } from "~/app/_components/shell";
import { Smash } from "~/app/_stage/smash";
import { LINKS } from "~/lib/portfolio";
import { getPublicArticles } from "~/server/public-cms";

export const preferredRegion = "bom1";
export const revalidate = 3600;

export const metadata = {
  title: "Writing — Ali Abdullah",
  description: "Posts about AI security, agents and dev life.",
};

export default async function WritingPage() {
  const articles = await getPublicArticles();
  return (
    <Shell agents={["claude", "kiro"]}>
      <Smash
        className="smash-page"
        lines={["Things", "I said."]}
        agents={["opencode", "codex"]}
      />
      {articles.length > 0 && (
        <section className="insta insta-text" aria-label="Articles">
          <ArticleList articles={articles} as="h2" />
        </section>
      )}
      <section className="insta" aria-labelledby="insta">
        <div className="insta-head">
          <h2 id="insta">
            {articles.length > 0 ? "On Instagram" : "So far, all on Instagram"}
          </h2>
          <a href={LINKS.instagram} target="_blank" rel="noopener noreferrer">
            @ali.breaks.ai
          </a>
        </div>
        <PostRow />
      </section>
    </Shell>
  );
}
