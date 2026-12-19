import Link from "next/link";
import { Hang } from "~/app/_stage/hang";
import { LINKS, POSTS } from "~/lib/portfolio";

export function PostRow() {
  return (
    <ul className="posts">
      {POSTS.map((p) => (
        <li key={p.href}>
          <Hang strap={56}>
            <a href={p.href} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.img}
                alt={`Instagram post: ${p.title}`}
                width={1080}
                height={1350}
                loading="lazy"
                draggable={false}
              />
            </a>
          </Hang>
        </li>
      ))}
    </ul>
  );
}

const newest = <T extends { date: string }>(list: T[]) =>
  [...list].sort((a, b) => b.date.localeCompare(a.date));

export function ArticleList({
  articles,
  as: Tag = "h3",
}: {
  articles: { slug: string; title: string; date: string; lede: string }[];
  as?: "h2" | "h3";
}) {
  return (
    <ul className="articles">
      {newest(articles).map((a) => (
        <li key={a.slug}>
          <Link href={`/writing/${a.slug}`}>
            <Tag>{a.title}</Tag>
            <span>{a.date.replaceAll(" · ", "-")}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Posts() {
  return (
    <section className="insta" aria-labelledby="insta">
      <div className="section-head">
        <h2 id="insta">
          On <em>Instagram</em>
        </h2>
        <a href={LINKS.instagram} target="_blank" rel="noopener noreferrer">
          @ali.breaks.ai
        </a>
      </div>
      <PostRow />
    </section>
  );
}
