import { Contact } from "~/app/_components/contact";
import { PostList } from "~/app/_components/post-list";
import { Site } from "~/app/_components/site";
import { getPublicArticles } from "~/server/public-cms";

export const preferredRegion = "bom1";
export const revalidate = 3600;

export const metadata = {
  title: "Writing — Ali Abdullah",
};

export default async function WritingPage() {
  const articles = await getPublicArticles();

  const years: Record<string, typeof articles> = {};
  for (const article of articles) {
    const year = article.date.slice(0, 4);
    (years[year] ??= []).push(article);
  }
  const newestFirst = Object.entries(years).sort(([a], [b]) =>
    b.localeCompare(a),
  );

  return (
    <Site>
      <main id="main">
        <header className="page-head wrap">
          <h1>Notes from a working engineer.</h1>
          <p>
            Mostly post-mortems, hard-won lessons, and reading notes. Newest
            first.
          </p>
        </header>

        <div className="wrap years">
          {newestFirst.map(([year, posts]) => (
            <section key={year}>
              <h2>{year}</h2>
              <PostList posts={posts} />
            </section>
          ))}
          {articles.length === 0 && (
            <p className="empty">
              No posts yet. The projects page has long write-ups in the
              meantime.
            </p>
          )}
        </div>
      </main>
      <Contact />
    </Site>
  );
}
