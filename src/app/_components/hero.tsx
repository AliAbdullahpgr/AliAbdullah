import { Cartouche } from "./cartouche";
import { TileWall } from "./tile-wall";

interface HeroProps {
  name: string;
  role: string;
  location: string;
  tagline: string;
  emphasis: string;
  email: string;
}

export function Hero({
  name,
  role,
  location,
  tagline,
  emphasis,
  email,
}: HeroProps) {
  const sentence = tagline.includes(emphasis)
    ? tagline
    : `${tagline} ${emphasis}`;

  return (
    <section className="hero">
      <div className="hero-field">
        <TileWall />
        <div className="hero-panel">
          <h1>{name}</h1>
          <p className="hero-tagline">{sentence}</p>
          <p className="hero-role">
            {role} in {location}
          </p>
          <div className="actions">
            <a className="button" href="#work">
              See my projects
            </a>
            <a className="button button-quiet" href={`mailto:${email}`}>
              Email me
            </a>
          </div>
        </div>
        <Cartouche word="علی عبداللہ" className="hero-name" />
      </div>
    </section>
  );
}
