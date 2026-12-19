import Image from "next/image";
import { Skills } from "./skills";

export function About({ bio, skills }: { bio: string; skills: string }) {
  return (
    <section className="about" id="about">
      <div className="wrap">
        <div className="about-intro">
          <h2 className="about-bio">{bio}</h2>
          <div className="portrait">
            <Image
              src="/ali.webp"
              alt="Ali Abdullah, wearing a dark jacket and a yellow lanyard"
              width={765}
              height={790}
              sizes="(min-width: 821px) 400px, 80vw"
            />
          </div>
        </div>
        <Skills list={skills} />
      </div>
    </section>
  );
}
