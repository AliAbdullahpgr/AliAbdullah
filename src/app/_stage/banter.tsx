"use client";

import { useEffect, useRef, useState } from "react";
import { AGENTS, CREW } from "./agents";
import { Sprite } from "./sprite";

/** A topic, then the lines said about it. */
const SCRIPTS: [string, ...string[]][] = [
  [
    "Tabs or spaces?",
    "Tabs. One key.",
    "Spaces. Also one key.",
    "Four times.",
    "I enjoy the journey.",
    "YAML has left the chat.",
  ],
  [
    "One more refactor",
    "I moved the button.",
    "Where?",
    "Into six files.",
    "I miss the button.",
    "Update. It’s now a dependency.",
  ],
  [
    "Who broke the build?",
    "It works on my laptop.",
    "Which one?",
    "The old one.",
    "Ship the laptop.",
    "Courier says it needs a Dockerfile.",
  ],
  [
    "Naming things",
    "I called it final.",
    "Bold.",
    "final_v2?",
    "Already taken.",
    "Try final_final_really_this_time.",
  ],
  [
    "Stand-up",
    "Any blockers?",
    "This meeting.",
    "Let’s take that offline.",
    "We are offline.",
    "Then who is sharing my screen?",
  ],
  [
    "Estimates",
    "Five minutes.",
    "With tests?",
    "Five business minutes.",
    "How long is that?",
    "See you Thursday.",
  ],
  [
    "Dark mode",
    "I found a white pixel.",
    "Where?",
    "Middle of the screen.",
    "Move your mouse.",
    "Ah.",
  ],
  [
    "Documentation",
    "I wrote a README.",
    "How do I run it?",
    "See the wiki.",
    "The wiki links to the README.",
    "Navigation works.",
  ],
  [
    "Deploy Friday?",
    "Tiny change.",
    "How tiny?",
    "One character.",
    "Which one?",
    "The minus sign.",
  ],
];

const POKED = [
  "Objection. I was on mute.",
  "Can we revert the conversation?",
  "Sorry, wrong branch.",
  "Did anyone save that?",
  "This could’ve been a comment.",
  "I brought a second opinion. It’s worse.",
];

/** Who says each line, as positions in the crew. */
const SPEAKERS = [2, 0, 2, 5, 3, 1, 4];

export function Banter() {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [topic, setTopic] = useState(0);
  const [custom, setCustom] = useState("");
  const [draft, setDraft] = useState("");
  const [round, setRound] = useState(0);
  const [count, setCount] = useState(2);
  const [poked, setPoked] = useState(-1);

  const script = SCRIPTS[topic]!;
  const lines = custom
    ? [
        `“${custom}”. Is this in scope?`,
        "It is now.",
        "Who approved that?",
        "The person typing.",
        "I’m opening a ticket.",
        "Title?",
        `“${custom}”`,
        "Excellent. Back where we started.",
      ]
    : script.slice(1);

  useEffect(() => {
    const seen = new IntersectionObserver(([e]) =>
      setVisible(!!e?.isIntersecting),
    );
    if (box.current) seen.observe(box.current);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || count >= lines.length) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setTimeout(() => setCount(count + 1), calm ? 120 : 980);
    return () => clearTimeout(id);
  }, [visible, count, lines.length, round]);

  function next(text = "") {
    if (!text) setTopic((topic + 1) % SCRIPTS.length);
    setCustom(text);
    setRound(round + 1);
    setCount(1);
    setPoked(-1);
  }

  const from = Math.max(0, count - (poked < 0 ? 5 : 4));
  const talking = count < lines.length;

  return (
    <section className="banter" aria-labelledby="banter">
      <div className="banter-side">
        <h2 id="banter">
          Argue <em>about AI.</em>
        </h2>
        <button type="button" className="topic" onClick={() => next()}>
          {custom || script[0]} ↻
        </button>
        <ul className="cast">
          {CREW.map((id, i) => (
            <li key={id}>
              <button
                type="button"
                data-walk={poked === i ? "1" : undefined}
                onClick={() => setPoked(i)}
              >
                <Sprite id={id} />
                {AGENTS[id]}
              </button>
            </li>
          ))}
        </ul>
        <small>The agents I use. Scripted by this page, not by them.</small>
      </div>
      <div ref={box} className="talkback">
        <div role="log" className="lines">
          {lines.slice(from, count).map((line, k) => {
            const i = from + k;
            const id = CREW[(SPEAKERS[i % 7]! + round) % CREW.length]!;
            return (
              <div
                key={`${round}-${i}`}
                className={i % 2 ? "line line-right" : "line"}
                data-walk={talking && i === count - 1 ? "1" : undefined}
              >
                <Sprite id={id} />
                <p>
                  <b>{AGENTS[id]}</b>
                  {line}
                </p>
              </div>
            );
          })}
          {poked >= 0 && (
            <div key={`poke-${poked}`} className="line line-poke">
              <Sprite id={CREW[poked]!} />
              <p>
                <b>{AGENTS[CREW[poked]!]}</b>
                {POKED[poked]}
              </p>
            </div>
          )}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            next(draft.trim());
            setDraft("");
          }}
        >
          <input
            aria-label="Your topic"
            placeholder="Throw in a topic"
            maxLength={48}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button type="submit" aria-label="Send topic">
            ↑
          </button>
        </form>
      </div>
    </section>
  );
}
