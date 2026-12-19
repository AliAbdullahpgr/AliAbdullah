import { Hang } from "~/app/_stage/hang";
import { JOBS } from "~/lib/portfolio";

/** Every job comes with a lanyard, so each one is an access pass in its own colours. */
export function Jobs() {
  return (
    <section className="jobs" aria-labelledby="jobs">
      <div className="section-head">
        <h2 id="jobs">
          Where I&apos;ve <em>worked</em>
        </h2>
      </div>
      <ul>
        {JOBS.map((job) => (
          <li key={job.id}>
            <Hang strap={56}>
              <div className={`pass pass-${job.id}`}>
                <h3>
                  <a href={job.href} target="_blank" rel="noopener noreferrer">
                    {job.place}
                  </a>
                </h3>
                <p className="pass-role">{job.role}</p>
                <p>{job.line}</p>
                <div className="pass-foot">
                  <p className="pass-when">{job.when}</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={job.logo.src}
                    alt=""
                    width={job.logo.w}
                    height={job.logo.h}
                    loading="lazy"
                    draggable={false}
                  />
                </div>
              </div>
            </Hang>
          </li>
        ))}
      </ul>
    </section>
  );
}
