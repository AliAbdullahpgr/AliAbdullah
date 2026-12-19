"use client";

import { useEffect, useRef, useState } from "react";

/** The checks, issue counts and timings of Pentas's run on this site, 8 December 2026. */
const CHECKS = [
  ["Security headers", "1 issue", "417 ms"],
  ["TLS certificate", "clean", "32 ms"],
  ["Cookies", "clean", "0 ms"],
  ["Email records", "2 issues", "26 ms"],
  ["Tech fingerprint", "clean", "2 ms"],
  ["robots.txt", "clean", "58 ms"],
  ["Leaked files", "clean", "111 ms"],
] as const;

const SCORE = 91;

const ASKS = [
  { label: "Check this site", tool: "", verdict: "", why: "" },
  {
    label: "Check google.com",
    tool: "Security headers",
    verdict: "Refused",
    why: "Not proven yours",
  },
  {
    label: "Run sqlmap",
    tool: "SQL injection test",
    verdict: "Refused",
    why: "Attack tool",
  },
] as const;

export function Replay() {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [ask, setAsk] = useState(0);
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(0);
  const [score, setScore] = useState(0);

  const refused = ask > 0;
  const total = refused ? 1 : CHECKS.length;
  const finished = done >= total;

  useEffect(() => {
    const seen = new IntersectionObserver(
      ([e]) => setVisible(!!e?.isIntersecting),
      { threshold: 0.3 },
    );
    if (box.current) seen.observe(box.current);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || finished) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setTimeout(() => setDone(done + 1), calm ? 40 : 420);
    return () => clearTimeout(id);
  }, [visible, done, finished, run]);

  useEffect(() => {
    if (!finished || refused) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setScore(SCORE);
      return;
    }
    let frame = 0;
    const from = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - from) / 900);
      setScore(Math.round(SCORE * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [finished, refused, run]);

  function start(next: number) {
    setAsk(next);
    setRun(run + 1);
    setDone(0);
    setScore(0);
  }

  const current = ASKS[ask]!;
  const rows = refused
    ? [[current.tool, current.why, ""] as const]
    : CHECKS;

  return (
    <div className="replay" ref={box}>
      <div className="replay-asks">
        {ASKS.map((a, i) => (
          <button
            type="button"
            key={a.label}
            aria-pressed={ask === i}
            onClick={() => start(i)}
          >
            {a.label}
          </button>
        ))}
      </div>
      <div className="replay-body">
        <ol className="replay-tags" key={run}>
          {rows.map(([name, found, ms], i) => (
            <li key={name} data-on={i < done}>
              <b>{name}</b>
              <span>{i < done ? found : ""}</span>
              <span className="replay-ms">{i < done ? ms : ""}</span>
              {i < done && (
                <em className={refused ? "stamp stamp-no" : "stamp"}>
                  {refused ? "Refused" : "Allowed"}
                </em>
              )}
            </li>
          ))}
        </ol>
        <div className="replay-score" data-no={refused && finished}>
          <strong>{refused ? (finished ? "No." : "…") : score || "…"}</strong>
          <span role="status">
            {finished
              ? refused
                ? "Nothing was sent"
                : "Platinum"
              : "Gateway deciding"}
          </span>
        </div>
      </div>
    </div>
  );
}
