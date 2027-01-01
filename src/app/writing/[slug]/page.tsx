import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd, breadcrumbs } from "~/app/_components/json-ld";
import { Markdown } from "~/app/_components/markdown";
import { Shell } from "~/app/_components/shell";
import { Shot } from "~/app/_components/shot";
import { WORK } from "~/lib/portfolio";
import { isoDate, pageMetadata, seoDescription, seoTitle } from "~/lib/seo";
import { SITE_URL } from "~/lib/site";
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
  if (!article) return { title: "Not found", robots: { index: false } };
  return pageMetadata({
    title: seoTitle(article.title, "article"),
    description: seoDescription(article.lede, article.title),
    path: `/writing/${article.slug}`,
    type: "article",
    image: article.image
      ? { url: article.image, alt: article.title }
      : undefined,
  });
}

export default async function ArticlePage({ params }: Params) {
  const article = await getPublicArticleBySlug((await params).slug);
  if (!article) notFound();
  const tags = article.tags as unknown as string[];
  const published = isoDate(article.date) ?? article.createdAt.toISOString();
  const related = WORK[0];

  return (
    <Shell agents={["antigravity", "codex"]}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: article.title,
          description: article.lede,
          datePublished: published,
          dateModified: article.updatedAt.toISOString(),
          image: article.image ?? undefined,
          author: {
            "@type": "Person",
            name: "Ali Abdullah",
            url: `${SITE_URL}/`,
          },
          mainEntityOfPage: `${SITE_URL}/writing/${article.slug}`,
        }}
      />
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: "Writing", path: "/writing" },
          { name: article.title, path: `/writing/${article.slug}` },
        ])}
      />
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
          <Shot
            src={article.image}
            alt={article.title}
            width={1200}
            height={630}
            sizes="(max-width: 700px) 100vw, 720px"
            priority
          />
        )}
        <Markdown>{article.content ?? ""}</Markdown>
        {tags.length > 0 && <p className="stack">{tags.join(", ")}</p>}
        {related && (
          <p>
            <Link href={`/projects/${related.slug}`}>{related.title}</Link>
            {" · "}
            <Link href="/projects">All projects</Link>
          </p>
        )}
      </article>
    </Shell>
  );
}
