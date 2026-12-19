import Link from "next/link";
import { notFound } from "next/navigation";
import { Contact } from "~/app/_components/contact";
import { CopyLink } from "~/app/_components/copy-link";
import { Markdown } from "~/app/_components/markdown";
import { Site } from "~/app/_components/site";
import {
  getPublicArticleBySlug,
  getPublicArticles,
} from "~/server/public-cms";

export const preferredRegion = "bom1";
export const revalidate = 86400;

export async function generateStaticParams() {
  const articles = await getPublicArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getPublicArticleBySlug(slug);
  if (!article) return { title: "Not Found" };
  return { title: `${article.title} — Ali Abdullah` };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getPublicArticleBySlug(slug);
  if (!article) notFound();

  return (
    <Site>
      <main id="main">
        <header className="article-head">
          <h1>{article.title}</h1>
          <p className="lede">{article.lede}</p>
          <p className="article-facts">
            {article.date.replaceAll(" · ", "-")}, {article.readTime},{" "}
            {article.category}
          </p>
        </header>

        {article.image && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img className="article-cover wrap" src={article.image} alt="" />
        )}

        <div className="prose article-body">
          <Markdown>{article.content}</Markdown>
        </div>

        <footer className="article-foot">
          <p>Filed under {(article.tags as unknown as string[]).join(", ")}.</p>
          <div className="actions">
            <CopyLink />
            <Link className="button button-quiet" href="/writing">
              See all posts
            </Link>
          </div>
        </footer>
      </main>
      <Contact />
    </Site>
  );
}
