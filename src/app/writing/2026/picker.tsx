"use client";

import { useEffect, useRef, useState } from "react";
import { FIVE_MODELS } from "~/lib/portfolio";

const PAGES = [
  {
    id: "gpt",
    name: "GPT-6.3 Astra",
    short: "GPT",
    via: "Codex",
    logo: "codex",
  },
  {
    id: "grok",
    name: "Grok 4.7",
    short: "Grok",
    via: "Grok Build",
    logo: "grokbuild",
  },
  {
    id: "glm",
    name: "GLM 5.4",
    short: "GLM",
    via: "OpenCode",
    logo: "opencode",
  },
  {
    id: "deepseek",
    name: "DeepSeek V4.1 Flash",
    short: "DeepSeek",
    via: "Command Code",
    logo: "commandcode",
  },
  {
    id: "opus",
    name: "Opus 5.6",
    short: "Opus",
    via: "Claude Code",
    logo: "claude",
  },
] as const;

type Id = (typeof PAGES)[number]["id"];

const fromHash = (): Id =>
  PAGES.find((p) => `#${p.id}` === window.location.hash)?.id ?? PAGES[0].id;

/** The hash holds the choice, so /writing/2026#opus opens on Opus. */
export function Picker() {
  const [id, setId] = useState<Id>();
  const [ready, setReady] = useState<Id>();
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const sync = () => setId(fromHash());
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const page = PAGES.find((p) => p.id === id) ?? PAGES[0];
  const src = `/2026/${page.id}.html`;

  const pick = (next: Id) => {
    setId(next);
    window.history.replaceState(null, "", `#${next}`);
  };

  return (
    <div className="five">
      {/* The page itself never scrolls, so a wheel over the bar moves the site. */}
      <div
        className="five-bar"
        onWheel={(e) => frame.current?.contentWindow?.scrollBy(0, e.deltaY)}
      >
        <div className="five-line">
          <h1>{FIVE_MODELS.title}</h1>
          <p>Same notes for each. None of them saw the others.</p>
          <a href={src} target="_blank" rel="noopener">
            Open full page
          </a>
        </div>
        <fieldset className="five-pick">
          <legend className="sr-only">Pick a model</legend>
          {PAGES.map((p) => (
            <label key={p.id}>
              <input
                type="radio"
                name="model"
                value={p.id}
                checked={page.id === p.id}
                onChange={() => pick(p.id)}
              />
              <span className="five-logo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/2026/${p.logo}.svg`} alt="" data-logo={p.logo} />
              </span>
              <span className="five-name">
                <b>{p.name}</b>
                <b className="five-short">{p.short}</b>
                <small>{p.via}</small>
              </span>
            </label>
          ))}
        </fieldset>
      </div>
      {id && (
        <iframe
          key={page.id}
          ref={frame}
          src={src}
          title={`Ali's 2026 by ${page.name}`}
          data-ready={ready === page.id}
          onLoad={() => setReady(page.id)}
        />
      )}
    </div>
  );
}
