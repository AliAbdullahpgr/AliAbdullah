import Image from "next/image";
import { socials } from "./socials";

const posts = [
  {
    title: "Same scenario, 12.5 vs 100",
    href: "https://www.instagram.com/reel/DhHh9i4OVAe/",
    src: "/work/post-nsct.webp",
    kind: "Watch the reel",
  },
  {
    title: "Computer science is all about coding. Is it?",
    href: "https://www.instagram.com/reel/Dg4E7ckCP5A/",
    src: "/work/post-coding.webp",
    kind: "Watch the reel",
  },
  {
    title: "The story so far",
    href: "https://www.instagram.com/p/Dg17sp6NIfK/",
    src: "/work/post-story.webp",
    kind: "Swipe through it",
  },
];

export function Instagram() {
  return (
    <section className="instagram" aria-labelledby="instagram-title">
      <div className="wrap">
        <h2 id="instagram-title">
          I build things, break them, and argue about AI.
        </h2>
        <ul className="insta-posts">
          {posts.map(({ title, href, src, kind }) => (
            <li key={href}>
              <a href={href}>
                <Image
                  src={src}
                  alt=""
                  width={1080}
                  height={1350}
                  sizes="(min-width: 821px) 400px, 80vw"
                />
                <h3>{title}</h3>
                <span className="build-link">{kind}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="actions">
          <a className="button" href={socials.instagram}>
            Follow @ali.breaks.ai
          </a>
          <a className="button button-quiet" href={socials.youtube}>
            Watch on YouTube
          </a>
        </div>
      </div>
    </section>
  );
}
