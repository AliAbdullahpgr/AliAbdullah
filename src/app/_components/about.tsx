import { Skills } from "./skills";

export function About({ bio, skills }: { bio: string; skills: string }) {
  return (
    <section className="about" id="about">
      <div className="wrap">
        <h2 className="about-bio">{bio}</h2>
        <Skills list={skills} />
      </div>
    </section>
  );
}
