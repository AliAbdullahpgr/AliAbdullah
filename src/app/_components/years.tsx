import { Grow } from "~/app/_stage/grow";
import { YEARS } from "~/lib/portfolio";

export function Years() {
  return (
    <section className="years" aria-labelledby="years">
      <h2 id="years">
        The story <em>so far</em>
      </h2>
      {YEARS.map((y, i) => (
        <Grow className={`year y${i}`} key={y.year}>
          <h3>{y.year}</h3>
          <div>
            {y.note && <p>{y.note}</p>}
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
    </section>
  );
}
