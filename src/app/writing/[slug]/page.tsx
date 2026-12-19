import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "~/app/_components/markdown";
import { Shell } from "~/app/_components/shell";
import { getPublicArticleBySlug, getPublicArticles } from "~/server/public-cms";

export const preferredRegion = "bom1";
export const revalidate = 86400;

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const articles = await getPublicArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Params) {
  const article = await getPublicArticleBySlug((await params).slug);
  if (!article) return { title: "Not found" };
  return {
    title: `${article.title} — Ali Abdullah`,
    description: article.lede,
  };
}

export default async function ArticlePage({ params }: Params) {
  const article = await getPublicArticleBySlug((await params).slug);
  if (!article) notFound();
  const tags = article.tags as unknown as string[];

  return (
    <Shell agents={["antigravity", "codex"]}>
      <article className="article">
        <header>
          <Link href="/writing">All writing</Link>
          <h1>{article.title}</h1>
          <p className="article-lede">{article.lede}</p>
          <p className="note">
            {article.date.replaceAll(" · ", "-")}, {article.readTime}
          </p>
        </header>
        {article.image && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={article.image} alt="" />
        )}
        <Markdown>{article.content ?? ""}</Markdown>
        {tags.length > 0 && <p className="stack">{tags.join(", ")}</p>}
      </article>
    </Shell>
  );
}
