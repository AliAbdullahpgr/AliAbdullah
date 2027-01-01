import { JsonLd, breadcrumbs } from "~/app/_components/json-ld";
import { ArticleList, PostRow } from "~/app/_components/posts";
import { Shell } from "~/app/_components/shell";
import { Smash } from "~/app/_stage/smash";
import { FIVE_MODELS, LINKS } from "~/lib/portfolio";
import { PAGE_SEO, pageMetadata } from "~/lib/seo";
import { getPublicArticles } from "~/server/public-cms";

export const preferredRegion = "bom1";
export const revalidate = 3600;

export const metadata = pageMetadata({
  title: PAGE_SEO.writing.title,
  description: PAGE_SEO.writing.description,
  path: PAGE_SEO.writing.path,
});

export default async function WritingPage() {
  const articles = [FIVE_MODELS, ...(await getPublicArticles())];
  return (
    <Shell agents={["claude", "kiro"]}>
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: "Writing", path: "/writing" },
        ])}
      />
      <Smash
        className="smash-page"
        lines={["Things", "I said."]}
        agents={["opencode", "codex"]}
      />
      <section className="insta insta-text" aria-label="Articles">
        <ArticleList articles={articles} as="h2" />
      </section>
      <section className="insta" aria-labelledby="insta">
        <div className="insta-head">
          <h2 id="insta">On Instagram</h2>
          <a href={LINKS.instagram} target="_blank" rel="noopener noreferrer">
            @ali.breaks.ai
          </a>
        </div>
        <PostRow />
      </section>
    </Shell>
  );
}
