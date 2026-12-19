import { Grow } from "~/app/_stage/grow";
import { LINKS, YEARS } from "~/lib/portfolio";
import { getSolved } from "~/server/leetcode";

export async function Years() {
  const solved = await getSolved();
  const squares = (["easy", "medium", "hard"] as const).flatMap((level) =>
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
          <p>
            <a href={LINKS.leetcode} target="_blank" rel="noopener noreferrer">
              LeetCode problems solved
            </a>
            : {solved.easy} easy, {solved.medium} medium, {solved.hard} hard
          </p>
        </div>
      </div>
    </section>
  );
}
