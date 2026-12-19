"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  Check,
  ChevronDown,
  Globe,
  Lightbulb,
  LoaderCircle,
  LockKeyhole,
  Network,
  ShieldCheck,
  SquareTerminal,
  X,
  type LucideIcon,
} from "lucide-react";
import { BRANDS } from "./brands";
import { RUNS, SITE, typed, type Line, type SpecStep, type Step } from "./runs";

type Verdict = "allowed" | "refused";

type Item =
  | { kind: "user" | "say"; text: string }
  | { kind: "think"; text: string; seconds: number; done: boolean }
  | {
      kind: "tool";
      name: string;
      target: string;
      result: string;
      reasons: string[];
      verdict?: Verdict;
    }
  | { kind: "spec"; steps: SpecStep[]; elapsed: number; done: boolean };

/** Thrown to end a replay that a newer one has replaced. */
const STOP = new Error("run replaced");

function Brand({ name }: { name: keyof typeof BRANDS }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={BRANDS[name]} />
    </svg>
  );
}

const STEP_ICON: Record<SpecStep["kind"], LucideIcon> = {
  firewall: ShieldCheck,
  shell: SquareTerminal,
  browser: Globe,
  thought: Lightbulb,
};

const clock = (s: number) =>
  `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function Think({ item }: { item: Extract<Item, { kind: "think" }> }) {
  return (
    <details className="pt-think">
      <summary>
        <ChevronDown aria-hidden="true" />
        <span data-busy={!item.done}>
          {item.done ? `Thought for ${item.seconds} s` : "Reasoning"}
        </span>
      </summary>
      <p>{item.text}</p>
    </details>
  );
}

function Tool({ item }: { item: Extract<Item, { kind: "tool" }> }) {
  return (
    <details className="pt-tool" data-verdict={item.verdict}>
      <summary>
        <i aria-hidden="true" />
        <span>
          <b>{item.name}</b>
          <small>
            {item.verdict ? item.result : `Asking the gateway · ${item.target}`}
          </small>
        </span>
        {item.verdict ? (
          <em className="pt-stamp">{item.verdict}</em>
        ) : (
          <LoaderCircle className="pt-spin" aria-label="Running" />
        )}
      </summary>
      <ul>
        {item.reasons.map((r, i) => {
          const failed =
            item.verdict === "refused" && i === item.reasons.length - 1;
          return (
            <li key={r} data-failed={failed}>
              {failed ? <X aria-hidden="true" /> : <Check aria-hidden="true" />}
              {r}
            </li>
          );
        })}
      </ul>
    </details>
  );
}

function Specialist({ item }: { item: Extract<Item, { kind: "spec" }> }) {
  const shells = item.steps.filter((s) => s.kind === "shell").length;
  return (
    <div className="pt-spec">
      <div className="pt-spec-head">
        <span>
          <Brand name="deepseek" />
        </span>
        <p>
          <b>PentAGI specialist</b>
          <small>
            {item.done
              ? `Finished · ${item.steps.length} steps · ${shells} commands`
              : "DeepSeek · working"}
          </small>
        </p>
        {item.done ? (
          <em className="pt-stamp pt-stamp-spec">Finished</em>
        ) : (
          <time>{clock(item.elapsed)}</time>
        )}
      </div>
      <ol>
        {item.steps.map((s, i) => {
          const Icon = STEP_ICON[s.kind];
          return (
            <li key={s.text} data-now={!item.done && i === item.steps.length - 1}>
              <Icon aria-hidden="true" />
              {s.text}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Prompt({ children }: { children: ReactNode }) {
  return (
    <>
      <span className="kali-frame">┌──(</span>
      <span className="kali-root">root㉿kali</span>
      <span className="kali-frame">)-[</span>
      <b>/work</b>
      <span className="kali-frame">]</span>
      <span className="kali-line">
        <span className="kali-frame">└─</span>
        <span className="kali-root"># </span>
        {children}
      </span>
    </>
  );
}

export function Bench() {
  const root = useRef<HTMLDivElement>(null);
  const talk = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const run = useRef(0);
  const [pick, setPick] = useState(0);
  const [items, setItems] = useState<Item[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [box, setBox] = useState<"stopped" | "starting" | "running">("stopped");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const watch = new IntersectionObserver(
      ([e]) => {
        seen.current = !!e?.isIntersecting;
        if (seen.current && run.current === 0) void play(0);
      },
      { threshold: 0.3 },
    );
    if (root.current) watch.observe(root.current);
    return () => {
      watch.disconnect();
      // Anything still playing sees a new number and stops.
      run.current = -1;
    };
    // The first run starts once, when the section is first seen.
  }, []);

  useEffect(() => {
    talk.current?.scrollTo({ top: talk.current.scrollHeight });
  }, [items]);
  useEffect(() => {
    screen.current?.scrollTo({ top: screen.current.scrollHeight });
  }, [lines]);

  async function play(index: number) {
    const id = Math.max(run.current, 0) + 1;
    run.current = id;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

    /** Waits, and holds the run while it is scrolled out of view. */
    const wait = async (ms: number) => {
      let left = calm ? 0 : ms;
      do {
        const step = Math.min(left, 120);
        await new Promise((r) => setTimeout(r, step));
        if (run.current !== id) throw STOP;
        if (seen.current) left -= step;
      } while (left > 0);
    };
    const add = (item: Item) => setItems((all) => [...all, item]);
    const change = (patch: (last: Item) => Item) =>
      setItems((all) => [...all.slice(0, -1), patch(all.at(-1)!)]);
    const print = (line: Line) => setLines((all) => [...all, line]);

    const act = async (step: Step) => {
      if (step.think) {
        const { text, seconds } = step.think;
        add({ kind: "think", text, seconds, done: false });
        await wait(seconds * 450);
        change((i) => (i.kind === "think" ? { ...i, done: true } : i));
        await wait(200);
      } else if (step.say) {
        const words = step.say.split(" ");
        add({ kind: "say", text: "" });
        for (let n = 1; n <= words.length; n++) {
          const text = words.slice(0, n).join(" ");
          change((i) => (i.kind === "say" ? { ...i, text } : i));
          await wait(32);
        }
        await wait(250);
      } else if (step.tool) {
        const { verdict, ms, ...rest } = step.tool;
        add({ kind: "tool", ...rest });
        await wait(240 + ms);
        change((i) => (i.kind === "tool" ? { ...i, verdict } : i));
        await wait(260);
      } else if (step.specialist) {
        add({ kind: "spec", steps: [], elapsed: 0, done: false });
        const each = step.specialist.seconds / step.specialist.steps.length;
        for (const [n, s] of step.specialist.steps.entries()) {
          change((i) =>
            i.kind === "spec" ? { ...i, steps: [...i.steps, s] } : i,
          );
          if (s.box) setBox(s.box);
          if (s.cmd) {
            print({ cmd: "" });
            for (let c = 2; c <= s.cmd.length + 1; c += 2) {
              const cmd = s.cmd.slice(0, c);
              setLines((all) => [...all.slice(0, -1), { cmd }]);
              await wait(20);
            }
            await wait(420);
          }
          for (const out of s.out ?? []) {
            print({ out });
            await wait(45);
          }
          // The clock shows how long the real run took, not this replay.
          for (let k = 1; k <= 8; k++) {
            const elapsed = each * (n + k / 8);
            change((i) => (i.kind === "spec" ? { ...i, elapsed } : i));
            await wait(90);
          }
        }
        change((i) => (i.kind === "spec" ? { ...i, done: true } : i));
        await wait(500);
      }
    };

    const { ask, steps } = RUNS[index]!;
    setPick(index);
    setBusy(true);
    setBox("stopped");
    setLines([]);
    setItems([{ kind: "user", text: ask }]);
    try {
      await wait(500);
      for (const step of steps) await act(step);
      setBusy(false);
    } catch (why) {
      if (why !== STOP) throw why;
    }
  }

  const enter = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem("cmd") as HTMLInputElement;
    const cmd = input.value.trim();
    input.value = "";
    if (cmd === "clear") return setLines([]);
    setLines((all) => [
      ...all,
      { cmd },
      ...typed(cmd).map((out) => ({ out })),
    ]);
  };

  return (
    <div className="pt-app" ref={root}>
      <div className="pt-chat">
        <header>
          <b>Chat</b>
          <small>{SITE}</small>
        </header>
        <div className="pt-talk" ref={talk} role="log" tabIndex={0} aria-label="Pentas chat">
          {items.map((item, i) => {
            if (item.kind === "think") return <Think item={item} key={i} />;
            if (item.kind === "tool") return <Tool item={item} key={i} />;
            if (item.kind === "spec") return <Specialist item={item} key={i} />;
            return (
              <p className={`pt-${item.kind}`} key={i}>
                {item.text}
              </p>
            );
          })}
        </div>
        <div className="pt-asks">
          {RUNS.map((r, i) => (
            <button
              type="button"
              key={r.ask}
              aria-pressed={pick === i}
              onClick={() => void play(i)}
            >
              {r.ask}
            </button>
          ))}
        </div>
      </div>

      <div className="kali">
        <header>
          <Brand name="kali" />
          <span>root@pentagi-terminal-28: /work</span>
          <span data-box={box}>
            <Brand name="docker" />
            {box}
          </span>
        </header>
        <div
          className="kali-screen"
          ref={screen}
          onClick={(e) => {
            if (getSelection()?.toString()) return;
            e.currentTarget.querySelector("input")?.focus({ preventScroll: true });
          }}
        >
          {lines.map((l, i) =>
            l.cmd !== undefined ? (
              <pre key={i}>
                <Prompt>{l.cmd}</Prompt>
              </pre>
            ) : (
              <pre key={i} data-refused={l.out?.startsWith("refused")}>
                {l.out}
              </pre>
            ),
          )}
          {busy && !lines.length && (
            <pre>
              <Prompt>
                <i className="kali-caret" />
              </Prompt>
            </pre>
          )}
          {!busy && (
            <form onSubmit={enter}>
              <pre>
                <Prompt>
                  <input
                    name="cmd"
                    aria-label="Type a command. Try help."
                    placeholder="try: help"
                    maxLength={80}
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                  />
                </Prompt>
              </pre>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

const KIT: [string, [string, LucideIcon | keyof typeof BRANDS | null][]][] = [
  [
    "Its own checks",
    [
      ["security_headers", null],
      ["tls_certificate", null],
      ["cookie_flags", null],
      ["dns_email", null],
      ["tech_fingerprint", null],
      ["exposed_paths", null],
    ],
  ],
  [
    "In the sandbox",
    [
      ["openssl", LockKeyhole],
      ["curl", "curl"],
      ["dig", Network],
      ["python", "python"],
      ["browser", Globe],
    ],
  ],
  [
    "Off by default",
    [
      ["nmap", null],
      ["nuclei", null],
      ["sqlmap", null],
    ],
  ],
];

/** What the agent can reach for, set like the spec plate on a machine. */
export function Kit() {
  return (
    <dl className="pt-kit">
      {KIT.map(([title, tools]) => (
        <div key={title}>
          <dt>{title}</dt>
          {tools.map(([name, Icon]) => (
            <dd key={name}>
              {typeof Icon === "string" ? (
                <Brand name={Icon} />
              ) : (
                Icon && <Icon aria-hidden="true" />
              )}
              {name}
            </dd>
          ))}
        </div>
      ))}
    </dl>
  );
}
