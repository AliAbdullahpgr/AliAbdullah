import Link from "next/link";
import { Shell } from "~/app/_components/shell";
import { WorkWall } from "~/app/_components/work-wall";
import { Years } from "~/app/_components/years";
import { Jobs } from "~/app/_components/jobs";
import { Pentas } from "~/app/_components/pentas";
import { Posts } from "~/app/_components/posts";
import { Smash } from "~/app/_stage/smash";
import { Banter } from "~/app/_stage/banter";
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
        accent={1}
        loose={16}
        floor={
          <p>Six agents I use. Break something, they&apos;ll fix it.</p>
        }
      >
        <div className="hero-who">
          <p>
            {cfg["about.name"] ?? "Ali Abdullah"},{" "}
            {(cfg["about.role"] ?? "Software Engineer").toLowerCase()} at{" "}
            {cfg["about.company"] ?? "VieroMind"}.
            <br />
            AI security · agents · dev life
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

      <Pentas />
      <WorkWall />
      <Jobs bio={cfg["about.bio2"]} />
      <Banter />
      <Years />
      <Posts articles={[...articles].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4)} />
    </Shell>
  );
}
