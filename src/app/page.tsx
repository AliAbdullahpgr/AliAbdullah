import Link from "next/link";
import { Jobs } from "~/app/_components/jobs";
import { Pentas } from "~/app/_components/pentas";
import { Posts } from "~/app/_components/posts";
import { Shell } from "~/app/_components/shell";
import { WorkWall } from "~/app/_components/work-wall";
import { Years } from "~/app/_components/years";
import { CREW } from "~/app/_stage/agents";
import { Banter } from "~/app/_stage/banter";
import { Blame } from "~/app/_stage/blame";
import { Smash } from "~/app/_stage/smash";
import { JOBS } from "~/lib/portfolio";

export const revalidate = 3600;

export default function Home() {
  const job = JOBS[0]!;
  return (
    <Shell>
      <Smash
        className="smash-hero"
        lines={["I build AI agents,", "then I break them."]}
        agents={CREW}
        loose={23}
        alive
      >
        <div className="hero-who">
          <p>
            {job.role} at {job.place}. 1.5 years building AI.
          </p>
          <Link className="go" href="/chat">
            Let&apos;s chat
          </Link>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="hero-ali"
          data-person=""
          src="/me/ali-cutout.webp"
          alt="Ali Abdullah, in a dark jacket with a yellow lanyard"
          width={765}
          height={790}
          fetchPriority="high"
        />
      </Smash>
      <Pentas />
      <Blame />
      <WorkWall />
      <Jobs />
      <Banter />
      <Years />
      <Posts />
    </Shell>
  );
}
