import dynamic from "next/dynamic";
import Link from "next/link";
import { Jobs } from "~/app/_components/jobs";
import { JsonLd } from "~/app/_components/json-ld";
import { Pentas } from "~/app/_components/pentas";
import { Posts } from "~/app/_components/posts";
import { Shell } from "~/app/_components/shell";
import { Shot } from "~/app/_components/shot";
import { WorkWall } from "~/app/_components/work-wall";
import { Years } from "~/app/_components/years";
import { CREW } from "~/app/_stage/agents";
import { Smash } from "~/app/_stage/smash";
import { JOBS, LINKS } from "~/lib/portfolio";
import { HOME_DESCRIPTION, HOME_TITLE, pageMetadata } from "~/lib/seo";
import { SITE_URL } from "~/lib/site";

const Banter = dynamic(() =>
  import("~/app/_stage/banter").then((mod) => mod.Banter),
);

export const revalidate = 3600;

const homeMeta = pageMetadata({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: "/",
});

export const metadata = {
  ...homeMeta,
  alternates: {},
  openGraph: {
    ...homeMeta.openGraph,
    url: `${SITE_URL}/`,
  },
};

export default function Home() {
  const job = JOBS[0]!;
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Ali Abdullah",
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/me/ali-cutout.webp`,
    jobTitle: job.role,
    worksFor: { "@type": "Organization", name: job.place, url: job.href },
    knowsAbout: ["AI security", "AI agents"],
    sameAs: Object.values(LINKS),
  };
  return (
    <Shell>
      <link rel="canonical" href={`${SITE_URL}/`} />
      <JsonLd data={person} />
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
        <Shot
          className="hero-ali"
          data-person=""
          src="/me/ali-cutout.webp"
          alt="Ali Abdullah, in a dark jacket with a yellow lanyard"
          width={765}
          height={790}
          priority
          sizes="(max-width: 700px) 70vw, 40vw"
        />
      </Smash>
      <Pentas />
      <WorkWall />
      <Jobs />
      <Banter />
      <Years />
      <Posts />
    </Shell>
  );
}
