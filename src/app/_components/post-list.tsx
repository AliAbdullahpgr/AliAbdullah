import Link from "next/link";

interface Post {
  slug: string;
  date: string;
  title: string;
  category: string;
}

export function PostList({
  posts,
  heading: Heading = "h3",
}: {
  posts: Post[];
  heading?: "h2" | "h3";
}) {
  return (
    <ul className="posts">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link href={`/writing/${post.slug}`}>
            <Heading>{post.title}</Heading>
            <span>{post.category}</span>
            <time dateTime={post.date.replaceAll(" · ", "-")}>
              {post.date.replaceAll(" · ", "-")}
            </time>
          </Link>
        </li>
      ))}
    </ul>
  );
}
