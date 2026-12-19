import { YEARS } from "~/lib/portfolio";
import { Grow } from "~/app/_stage/grow";

export function Years({ bio }: { bio?: string }) {
  return (
    <section className="years" aria-labelledby="years">
      <h2 id="years" className="sr-only">
        So far
      </h2>
      {YEARS.map((y, i) => (
        <Grow className={`year y${i}`} key={y.year}>
          <h3>{y.year}</h3>
          <div>
            {y.notes.map((n) => (
              <p key={n}>{n}</p>
            ))}
            {y.places.length > 0 && (
              <ul>
                {y.places.map(([place, what]) => (
                  <li key={what}>
                    <b>{place}</b>
                    <span>{what}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Grow>
      ))}
      {bio && <p className="bio">{bio}</p>}
    </section>
  );
}
