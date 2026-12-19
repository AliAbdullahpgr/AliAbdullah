"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { Stage } from "./engine";
import { AGENTS, type AgentId } from "./agents";
import { Sprite } from "./sprite";

interface SmashProps {
  as?: "h1" | "h2";
  lines: string[];
  agents: readonly AgentId[];
  /** Index of the line set in the brand italic. */
  accent?: number;
  className?: string;
  /** Index of a letter that falls off by itself, to show what the page does. */
  loose?: number;
  /** Letters in the longest line, for titles that come from the CMS. */
  longest?: number;
  children?: ReactNode;
  floor?: ReactNode;
}

export function Smash({
  as: Tag = "h1",
  lines,
  agents,
  accent,
  className = "",
  loose,
  longest,
  children,
  floor,
}: SmashProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const text = lines.join(" ");

  useEffect(() => {
    let gone = false;
    let timer = 0;
    const el = root.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const image = el.querySelector("img[data-person]");
    void Promise.all([
      import("matter-js"),
      import("./engine"),
      document.fonts.ready,
      image instanceof HTMLImageElement
        ? image.decode().catch(() => undefined)
        : undefined,
    ]).then(([matter, engine]) => {
      if (gone) return;
      const s = new engine.Stage(el, matter.default, still);
      stage.current = s;
      el.dataset.ready = "1";
      if (loose !== undefined && !still)
        timer = window.setTimeout(() => {
          if (!s.touched) s.nudge(loose);
          s.invite();
        }, 700);
    });
    return () => {
      gone = true;
      clearTimeout(timer);
      stage.current?.destroy();
      stage.current = null;
    };
  }, [loose, text]);

  return (
    <div
      ref={root}
      className={`smash ${className}`}
      style={longest ? ({ "--n": longest } as CSSProperties) : undefined}
    >
      <Tag className="smash-text">
        <span className="sr-only">{text}</span>
        <span aria-hidden="true">
          {lines.map((line, n) => (
            <span
              className={n === accent ? "smash-line brand" : "smash-line"}
              key={line}
            >
              {line.split(" ").map((word, w) => (
                <span className="smash-word" key={w}>
                  {[...word].map((char, c) => (
                    <span data-l="" key={c}>
                      {char}
                    </span>
                  ))}
                </span>
              ))}
            </span>
          ))}
        </span>
      </Tag>
      {children}
      <div aria-hidden="true">
        {agents.map((id) => (
          <div className="bot" data-bot={AGENTS[id]} key={id}>
            <span className="bot-bubble" data-bubble="" />
            <Sprite id={id} />
          </div>
        ))}
      </div>
      <div className="smash-floor" data-floor="">
        {floor}
        <button
          type="button"
          className="smash-btn"
          onClick={() => stage.current?.smashAll()}
          onKeyDown={(e) => {
            if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
            if (e.key !== " ") stage.current?.knockChar(e.key);
          }}
        >
          Break it<span className="sr-only">: the heading “{text}”</span>
        </button>
      </div>
    </div>
  );
}
