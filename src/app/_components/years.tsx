import { Grow } from "~/app/_stage/grow";
import { LINKS, YEARS } from "~/lib/portfolio";
import { SITE_MARKS } from "~/app/_stage/sites";
import { getAllSolved } from "~/server/codolio";

export async function Years() {
  const solved = await getAllSolved();
  const squares = (["easy", "medium", "hard", "unrated"] as const).flatMap((level) =>
    Array.from({ length: solved[level] }, (_, i) => ({
      level,
      id: `${level}-${i}`,
    })),
  );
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
      <div className="year solved">
        <h3>{solved.all}</h3>
        <div>
          <div className="squares" aria-hidden="true">
            {squares.map(({ level, id }) => (
              <i key={id} className={level} />
            ))}
          </div>
          <div className="solved-line">
            <ul className="solved-sites">
              {solved.sites.map(({ id, name, count }) => (
                <li key={id} title={`${name}: ${count}`}>
                  <svg
                    viewBox="0 0 24 24"
                    fill={SITE_MARKS[id].color}
                    role="img"
                    aria-label={`${name}: ${count}`}
                  >
                    <path d={SITE_MARKS[id].path} />
                  </svg>
                </li>
              ))}
            </ul>
            <p>
              <a href={LINKS.codolio} target="_blank" rel="noopener noreferrer">
                Problems solved
              </a>
              : {solved.easy} easy, {solved.medium} medium, {solved.hard} hard,{" "}
              {solved.unrated} unrated
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
