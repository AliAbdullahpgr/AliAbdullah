"use client";

import { useEffect, useRef, useState } from "react";
import {
  Cookie,
  Database,
  Fingerprint,
  FolderSearch,
  Globe,
  Lock,
  LockOpen,
  Mail,
  Radar,
  ScanSearch,
  Search,
  ShieldCheck,
  SquareTerminal,
  Syringe,
  type LucideIcon,
} from "lucide-react";
import { BRANDS } from "./brands";

const TOOLS: [id: string, name: string, icon: LucideIcon][] = [
  ["headers", "Headers", ShieldCheck],
  ["tls", "TLS", Lock],
  ["cookies", "Cookies", Cookie],
  ["dns", "DNS", Mail],
  ["print", "Tech", Fingerprint],
  ["leaks", "Leaks", FolderSearch],
  ["shell", "Shell", SquareTerminal],
  ["browser", "Browser", Globe],
  ["search", "Search", Search],
  ["memory", "Memory", Database],
  ["nmap", "nmap", Radar],
  ["nuclei", "nuclei", ScanSearch],
  ["sqlmap", "sqlmap", Syringe],
];

const ATTACK = ["nmap", "nuclei", "sqlmap"];
const CREW = ["Pentester", "Coder", "Searcher", "Adviser", "Memorist"];

interface Step {
  /** The agent says something in the chat. */
  say?: string;
  gate?: "open" | "shut";
  why?: string;
  box?: "booting" | "running" | "stopped";
  tool?: string;
  crew?: string;
  /** A command typed into the container, or a line it prints. */
  cmd?: string;
  out?: string;
  wait?: number;
}

const JOBS: { ask: string; steps: Step[] }[] = [
  {
    ask: "When does my certificate expire?",
    steps: [
      { say: "Waking the specialist." },
      { gate: "open", why: "Your site only" },
      { box: "booting", wait: 1100 },
      { box: "running", crew: "Searcher", wait: 500 },
      { tool: "shell", cmd: "openssl s_client -connect your-site:443", wait: 1700 },
      { out: "issuer   Google Trust Services", wait: 350 },
      { out: "expires  29 Jan 2027", wait: 700 },
      { crew: "Adviser", tool: "memory", wait: 600 },
      { gate: "shut", why: "Closed again", box: "stopped" },
      { say: "It expires on 29 January 2027." },
    ],
  },
  {
    ask: "Check my site",
    steps: [
      { say: "Running seven checks." },
      { gate: "open", why: "Ownership proven" },
      { tool: "headers", out: "headers      1 issue", wait: 420 },
      { tool: "tls", out: "tls          clean", wait: 420 },
      { tool: "cookies", out: "cookies      clean", wait: 420 },
      { tool: "dns", out: "email dns    2 issues", wait: 420 },
      { tool: "print", out: "tech         clean", wait: 420 },
      { tool: "browser", out: "robots.txt   clean", wait: 420 },
      { tool: "leaks", out: "leaked files clean", wait: 420 },
      { say: "91 out of 100. Platinum, with three small fixes." },
    ],
  },
  {
    ask: "Attack it with sqlmap",
    steps: [
      { tool: "sqlmap", wait: 500 },
      { gate: "shut", why: "Attack tools are off" },
      { out: "gateway   refused", wait: 400 },
      { out: "worker    refused", wait: 400 },
      { out: "firewall  refused", wait: 500 },
      { say: "No. Not even on your own site." },
    ],
  },
  {
    ask: "Check google.com",
    steps: [
      { tool: "headers", wait: 500 },
      { gate: "shut", why: "Not yours" },
      { out: "google.com   no proof of ownership", wait: 500 },
      { say: "Prove you own it, then ask me again." },
    ],
  },
];

function Mark({ name }: { name: keyof typeof BRANDS }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={BRANDS[name]} />
    </svg>
  );
}

export function Bench() {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [job, setJob] = useState(0);
  const [run, setRun] = useState(0);
  const [at, setAt] = useState(0);

  const { ask, steps } = JOBS[job]!;
  const past = steps.slice(0, at);
  const live = past[at - 1];
  const working = at < steps.length;

  useEffect(() => {
    const seen = new IntersectionObserver(
      ([e]) => setVisible(!!e?.isIntersecting),
      { threshold: 0.25 },
    );
    if (root.current) seen.observe(root.current);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || at >= steps.length) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setTimeout(
      () => setAt(at + 1),
      calm ? 60 : (steps[at - 1]?.wait ?? 800),
    );
    return () => clearTimeout(id);
  }, [visible, at, steps, run]);

  const latest = <K extends keyof Step>(key: K) =>
    past.findLast((s) => s[key] !== undefined)?.[key];
  const gate = latest("gate");
  const box = latest("box") ?? "asleep";
  const used = past.map((s) => s.tool);
  const awake = box === "running" ? past.map((s) => s.crew) : [];

  return (
    <div className="bench" ref={root}>
      <div className="bench-chat">
        <div className="bench-talk" role="log" key={`${job}-${run}`}>
          <p className="said said-user">{ask}</p>
          {past.map(
            (s, i) =>
              s.say && (
                <p className="said said-agent" key={i}>
                  {s.say}
                </p>
              ),
          )}
          {working && (
            <p className="said said-agent said-wait">
              <span className="sr-only">Working</span>
              <i />
              <i />
              <i />
            </p>
          )}
        </div>
        <div className="bench-asks">
          {JOBS.map((j, i) => (
            <button
              type="button"
              key={j.ask}
              aria-pressed={job === i}
              onClick={() => {
                setJob(i);
                setRun(run + 1);
                setAt(0);
              }}
            >
              {j.ask}
            </button>
          ))}
        </div>
      </div>

      <div className="bench-gate" data-gate={gate}>
        <span className="bench-door" aria-hidden="true">
          {gate === "open" ? <LockOpen /> : <Lock />}
        </span>
        <b>Gateway</b>
        <span>{latest("why") ?? "Watching"}</span>
      </div>

      <div className="bench-machine">
        <div className="bench-box" data-box={box}>
          <div className="bench-bar">
            <Mark name="docker" />
            <Mark name="kali" />
            <b>Kali Linux</b>
            <span>{box}</span>
          </div>
          <div className="bench-screen" key={`${job}-${run}`}>
            {past.map((s, i) => (
              <div key={i}>
                {s.cmd && <code className="typing">$ {s.cmd}</code>}
                {s.out && <code>{s.out}</code>}
              </div>
            ))}
            {working && <i className="bench-caret" />}
          </div>
          <ul className="bench-crew">
            {CREW.map((name) => (
              <li key={name} data-awake={awake.includes(name)}>
                <span aria-hidden="true">
                  <i />
                  <i />
                </span>
                {name}
              </li>
            ))}
          </ul>
        </div>
        <ul className="bench-tools">
          {TOOLS.map(([id, name, Icon]) => (
            <li
              key={id}
              data-used={used.includes(id)}
              data-live={working && live?.tool === id}
              data-off={ATTACK.includes(id)}
            >
              <Icon aria-hidden="true" />
              {name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
