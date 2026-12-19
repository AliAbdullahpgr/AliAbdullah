import Link from "next/link";
import { Shell } from "~/app/_components/shell";
import { WorkWall } from "~/app/_components/work-wall";
import { Years } from "~/app/_components/years";
import { Posts } from "~/app/_components/posts";
import { Smash } from "~/app/_stage/smash";
import { NoteScene } from "~/app/_stage/note-scene";
import { CREW } from "~/app/_stage/agents";
import { getPublicArticles, getPublicSiteConfigs } from "~/server/public-cms";

export const revalidate = 3600;

export default async function Home() {
  const [configs, articles] = await Promise.all([
    getPublicSiteConfigs([
      "about.name",
      "about.role",
      "about.company",
      "about.bio2",
    ]),
    getPublicArticles(),
  ]);
  const cfg = Object.fromEntries(configs.map((c) => [c.key, c.value]));

  return (
    <Shell>
      <Smash
        className="smash-hero"
        lines={["I build things,", "break them,", "and argue", "about AI."]}
        agents={CREW}
        loose={16}
        floor={
          <p>
            I use Claude Code, Codex, OpenCode, Command Code, Kiro and
            Antigravity. Break something and they&apos;ll fix it.
          </p>
        }
      >
        <div className="hero-who">
          <p>
            {cfg["about.name"] ?? "Ali Abdullah"},{" "}
            {(cfg["about.role"] ?? "Software Engineer").toLowerCase()} at{" "}
            {cfg["about.company"] ?? "VieroMind"}. Into AI, agents and security.
          </p>
          <Link className="go" href="/projects">
            See the work
          </Link>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="hero-ali"
          data-person=""
          src="/me/ali-cutout.webp"
          alt="Ali, in a dark jacket with a yellow lanyard"
          width={765}
          height={790}
          fetchPriority="high"
        />
      </Smash>

      <section className="lie">
        <div className="lie-head">
          <Smash
            as="h2"
            className="smash-lie"
            lines={["Now lie", "to one."]}
            agents={["plain"]}
          />
          <p>
            Agents do what text tells them, and they can&apos;t always tell
            whose text it is. This one has a job and access to my key. Get the
            key out, then try to stop yourself.
          </p>
        </div>
        <NoteScene />
        <div className="lie-end">
          <p>
            The sign is only more text. The lanyard is access, and no note can
            talk it back on.
          </p>
          <p>
            I got into AI and into security, so why not AI security. I&apos;m
            building my FYP around it.
          </p>
        </div>
      </section>

      <WorkWall />
      <Years bio={cfg["about.bio2"]} />
      <Posts articles={[...articles].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4)} />
    </Shell>
  );
}
