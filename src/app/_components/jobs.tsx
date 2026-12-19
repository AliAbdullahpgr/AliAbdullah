import { Hang } from "~/app/_stage/hang";
import { JOBS } from "~/lib/portfolio";

const STRAPS = [70, 121, 50, 101];

/** Every job comes with a lanyard, so each one here is an access pass. */
export function Jobs({ bio }: { bio?: string }) {
  return (
    <section className="jobs" aria-labelledby="jobs">
      <div className="jobs-head">
        <h2 id="jobs">
          Where I&apos;ve <em>worked</em>
        </h2>
        {bio && <p>{bio}</p>}
      </div>
      <ul>
        {JOBS.map((job, i) => (
          <li key={job.place}>
            <Hang strap={STRAPS[i]}>
              <div className="pass" data-now={job.now}>
                <h3>
                  {job.href ? (
                    <a
                      href={job.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {job.place}
                    </a>
                  ) : (
                    job.place
                  )}
                </h3>
                <p className="pass-role">{job.role}</p>
                <p>{job.line}</p>
                <p className="pass-when">{job.when}</p>
              </div>
            </Hang>
          </li>
        ))}
      </ul>
    </section>
  );
}
