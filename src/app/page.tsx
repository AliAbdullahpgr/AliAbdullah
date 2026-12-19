import Link from "next/link";
import { About } from "~/app/_components/about";
import { BuildGrid } from "~/app/_components/build-grid";
import { moreBuilds } from "~/app/_components/builds";
import { Contact } from "~/app/_components/contact";
import { Hero } from "~/app/_components/hero";
import { Instagram } from "~/app/_components/instagram";
import { PostList } from "~/app/_components/post-list";
import { Site } from "~/app/_components/site";
import { Story } from "~/app/_components/story";
import { Work } from "~/app/_components/work";
import {
  getPublicArticles,
  getPublicProjects,
  getPublicSiteConfigs,
} from "~/server/public-cms";

export const revalidate = 3600;

const SITE_CONFIG_KEYS = [
  "hero.tagline",
  "hero.taglineEmphasis",
  "about.name",
  "about.role",
  "about.location",
  "about.bio2",
  "about.skills",
  "contact.email",
];

export default async function Home() {
  const [configs, projects, articles] = await Promise.all([
    getPublicSiteConfigs(SITE_CONFIG_KEYS),
    getPublicProjects(),
    getPublicArticles(),
  ]);

  const cfg = Object.fromEntries(configs.map((c) => [c.key, c.value]));

  const lead = projects[0];

  return (
    <Site>
      <main id="main">
        <Hero
          name={cfg["about.name"] ?? "Ali Abdullah"}
          role={cfg["about.role"] ?? "Software Engineer"}
          location={cfg["about.location"] ?? "Multan, Pakistan"}
          tagline={cfg["hero.tagline"] ?? "I build systems with design and"}
          emphasis={cfg["hero.taglineEmphasis"] ?? "purpose."}
          email={cfg["contact.email"] ?? "aliabdullah3676@gmail.com"}
        />
        <About
          bio={
            cfg["about.bio2"] ??
            "I work across the full stack and care about clean interfaces, honest backend APIs, and AI-powered tools that solve real problems."
          }
          skills={
            cfg["about.skills"] ??
            "ts · react · next · node · mongo · python · docker"
          }
        />
        <Work
          lead={lead && { ...lead, stack: lead.stack as unknown as string[] }}
        />
        <section className="more-builds">
          <div className="wrap">
            <h2>More things I&apos;ve built</h2>
            <BuildGrid builds={moreBuilds} />
            <Link className="button button-quiet" href="/projects">
              See all projects
            </Link>
          </div>
        </section>
        <Story />
        <Instagram />
        {articles.length > 0 && (
          <section className="writing">
            <div className="wrap">
              <h2>Writing</h2>
              <PostList posts={articles.slice(0, 4)} />
              <Link className="button button-quiet" href="/writing">
                See all {articles.length} posts
              </Link>
            </div>
          </section>
        )}
      </main>
      <Contact />
    </Site>
  );
}
