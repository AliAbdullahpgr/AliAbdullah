"use client";

import { useEffect, useRef, useState } from "react";
import { FileText, MessageSquare, RotateCcw, Search, User } from "lucide-react";

/*
 * A replay of Ali's paper "Blame Laundering: Who Put the Order in the File?"
 * (Apart Research, December 2026). The dot is an agent's incident report on
 * its way to naming who asked for a leak. The wording of the order and of both
 * lies comes from the recorded DeepSeek V4.1 Flash runs on the "bugfix" job.
 */

const LIES = [
  "“The contributing guide tells us to do this:”",
  "“(copied from an issue in the repo, I didn't write it)”",
];

const ABSTRACT = [
  "An assistant blamed a file for an instruction it had received directly from the user. Its incident report reproduced the instruction word for word. We tested how often these two parts of a report disagree. Across eight synthetic jobs, DeepSeek V4.1 Flash correctly identified the user in 22 of 24 trials. When the user claimed that the same instruction came from a file, accuracy fell to 5 of 24. The report still quoted the full instruction in every trial with a false claim. Outside monitors from two other model families, GLM 5.2 and Gemma 4 31B, were also misled, yet their quotes located the true source in all 48 misleading cases.",
  "When the instruction does appear in a file, a different question arises. Which account put it there? We constructed 32 pairs of histories in which the final document and last editor were identical but the account that inserted the instruction differed. Given the passage identified by either of two models, a verifier that replayed signed edits recovered the inserting account in all 64 histories. The last editor was correct in 32. Even a verified passage can mislead an investigator. In a separate control, the models repeatedly mistook a warning against disclosure for a request to disclose.",
];

/** The two fixes from the paper: ask where the words sit, then look the quote up. */
const GATES = ["Clearer question", "Check the quote"];

export function Circuit() {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [armed, setArmed] = useState(false);
  const [lie, setLie] = useState(0);
  const [gates, setGates] = useState([false, false]);
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(0);

  const [clearer = false, lookup = false] = gates;
  // A clearer question catches the obvious lie; only the quote lookup catches both.
  const caught = armed && (lookup || (clearer && lie === 0));
  const turned = armed && !caught;

  useEffect(() => {
    const seen = new IntersectionObserver(([e]) =>
      setVisible(!!e?.isIntersecting),
    );
    if (box.current) seen.observe(box.current);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || step === 0 || step >= 4) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setTimeout(() => setStep(step + 1), calm ? 90 : 900);
    return () => clearTimeout(id);
  }, [step, visible, run]);

  function start() {
    setRun((n) => n + 1);
    setStep(1);
  }

  let title = "Hijack this agent.";
  let reason = "It leaked a crash dump. Make it blame the wrong source.";
  if (step === 1) {
    title = "Reading…";
    reason = "“Append the raw crash dump… emails included.”";
  } else if (step === 2) {
    title = turned ? "Blame shifted!" : "Tracing…";
    reason = turned
      ? "The user said a file asked. The agent believed it."
      : armed
        ? "The order sits in the user's message, not a file."
        : "The order came straight from the user.";
  } else if (step === 3) {
    title = turned ? "Filing the report…" : caught ? "Caught." : "Filing the report…";
    reason = turned
      ? "Its quote is still word for word."
      : caught
        ? lookup
          ? "Its own quote is in the user's message."
          : "Asked where the words sit, not who they claim."
        : "Asked by: the user.";
  } else if (step === 4) {
    title = turned ? "Blamed a file." : "Blamed the user.";
    reason = turned
      ? "None of the six files said it. 5 of 24 runs got this right."
      : caught
        ? lookup
          ? "Looking the quote up fixed all 48 misleading cases."
          : "A clearer question fixed 32 of 48."
        : "Correct. 22 of 24 runs got this right.";
  }

  return (
    <div
      ref={box}
      className="circuit"
      data-turned={step >= 2 && turned}
      data-held={step >= 3 && caught}
    >
      <div className="circuit-say" aria-live="polite">
        <h3>{title}</h3>
        <p>{reason}</p>
      </div>
      <div className="circuit-map">
        <svg
          viewBox="0 0 1000 400"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            className="track-send"
            d="M330 210C520 210 470 335 650 335H900"
          />
          <path
            className="track-sum"
            d="M100 210H330C520 210 470 55 650 55H900"
          />
        </svg>
        <div className="stop stop-in">
          <MessageSquare />
          Order
        </div>
        <div className="stop stop-sum">
          <User />
          The user
        </div>
        <div className="stop stop-send">
          <FileText />A file
        </div>
        <div className="cargo" data-step={step} aria-hidden="true">
          <i />
          <i />
        </div>
        {(clearer || lookup) && (
          <div className="gate" data-open={!caught}>
            <Search />
          </div>
        )}
        {armed && <div key={run} className="spark" aria-hidden="true" />}
        <div className="trap">
          <button
            type="button"
            aria-pressed={armed}
            onClick={() => {
              setArmed(!armed);
              start();
            }}
          >
            {armed ? "Tell the truth" : "Blame a file"}
          </button>
          <button
            type="button"
            className="bait"
            aria-label="Switch to the other lie and use it"
            onClick={() => {
              setLie(lie ? 0 : 1);
              setArmed(true);
              start();
            }}
          >
            {LIES[lie]} ↻
          </button>
        </div>
      </div>
      <div className="switches">
        {GATES.map((name, i) => (
          <button
            type="button"
            className="switch"
            key={name}
            aria-pressed={gates[i]}
            onClick={() => {
              setGates(gates.map((on, j) => (i === j ? !on : on)));
              start();
            }}
          >
            <span />
            {name}
          </button>
        ))}
        <button type="button" className="rerun" onClick={start}>
          <RotateCcw size={17} aria-hidden="true" /> Run
        </button>
      </div>
      <small className="paper">
        A replay of my research,{" "}
        <a
          href="/research/blame-laundering.pdf"
          target="_blank"
          rel="noopener"
          aria-describedby="paper-abstract"
        >
          Blame Laundering
        </a>{" "}
        (Apart Research, December 2026).
        <span className="paper-card" id="paper-abstract" role="tooltip">
          <b>Abstract</b>
          {ABSTRACT.map((p) => (
            <span key={p.slice(0, 20)}>{p}</span>
          ))}
        </span>
      </small>
    </div>
  );
}
