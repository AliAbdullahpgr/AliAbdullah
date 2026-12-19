"use client";

import {
  useEffect,
  useRef,
  type CSSProperties,
  type FormEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { ArrowUp } from "lucide-react";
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
  /** Lets the agents live their own lives and answer visitors. */
  alive?: boolean;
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
  alive = false,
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
      alive ? import("./life") : undefined,
      document.fonts.ready,
      image instanceof HTMLImageElement
        ? image.decode().catch(() => undefined)
        : undefined,
    ]).then(([matter, engine, life]) => {
      if (gone) return;
      const s = new engine.Stage(el, matter.default, still);
      stage.current = s;
      const write = (name: string) => (line: string) => {
        const out = el.querySelector(`[data-${name}]`);
        if (out) out.textContent = line;
      };
      if (life) s.life = new life.Life(s, write("news"), write("heard"));
      if (life && !still) s.wake();
      el.dataset.ready = "1";
      if (loose !== undefined && !still)
        timer = window.setTimeout(() => {
          if (!s.touched) s.nudge(loose);
        }, 700);
    });
    return () => {
      gone = true;
      clearTimeout(timer);
      stage.current?.destroy();
      stage.current = null;
    };
  }, [loose, text, alive]);

  const speak = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem("line") as HTMLInputElement;
    const line = input.value.trim();
    if (!line) return;
    input.value = "";
    void stage.current?.life?.hear(line);
  };
  /** Shows how the agent under the pointer feels. */
  const feel = (e: PointerEvent<HTMLDivElement>) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-bot]");
    const bot = stage.current?.bots.find((b) => b.el === el);
    const tag = el?.querySelector("[data-tag]");
    if (bot && tag)
      tag.textContent = `${bot.name}, ${stage.current?.life?.describe(bot)}`;
  };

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
      <div aria-hidden="true" onPointerOver={alive ? feel : undefined}>
        {agents.map((id) => (
          <div className="bot" data-bot={AGENTS[id]} key={id}>
            <span className="bot-bubble" data-bubble="" />
            <Sprite id={id} />
            {alive && <span className="bot-tag" data-tag="" />}
          </div>
        ))}
      </div>
      <div className="smash-floor" data-floor="">
        {floor}
        {alive && (
          <>
            <p className="smash-news" data-news="" aria-hidden="true" />
            <p className="sr-only" data-heard="" aria-live="polite" />
            <form className="smash-say" onSubmit={speak}>
              <input
                name="line"
                maxLength={160}
                autoComplete="off"
                enterKeyHint="send"
                placeholder="Say something to them"
                aria-label="Say something to the agents"
              />
              <button type="submit" aria-label="Send">
                <ArrowUp aria-hidden="true" />
              </button>
            </form>
          </>
        )}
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
