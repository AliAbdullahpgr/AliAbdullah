import { type Metadata } from "next";
import { SITE_URL } from "~/lib/site";

export const SITE_NAME = "Ali Abdullah";

export const HOME_TITLE =
  "Ali Abdullah — Founding Engineer, AI agents and security";
export const HOME_DESCRIPTION =
  "Founding Engineer at VieroMind, building Pentas AI. I build AI agents, then I break them. Projects, writing, and notes from Multan, Pakistan.";

export const PAGE_SEO = {
  home: { title: HOME_TITLE, description: HOME_DESCRIPTION, path: "/" },
  projects: {
    title: "Projects by Ali Abdullah: AI tools, security, and apps",
    description:
      "Things Ali Abdullah has built: Pentas AI, Code Muhafiz, NSCT Prompt Practice, MaslaSolve, SPHEREx Drift, SkillWeave, Bas Click Karo, and smaller tools.",
    path: "/projects",
  },
  writing: {
    title: "Writing by Ali Abdullah — AI security, agents, and 2026",
    description:
      "Writing by Ali Abdullah on AI security, agents, and a year of work, including a page five models made about 2026 and Instagram posts from @ali.breaks.ai.",
    path: "/writing",
  },
  writing2026: {
    title: "Five AIs made a page about my 2026, by Ali Abdullah",
    description:
      "I gave five models the same notes about my year and asked each one for a web page. None of them saw the others. Pick one and compare the pages.",
    path: "/writing/2026",
  },
  chat: {
    title: "Chat with an AI about Ali Abdullah’s work and projects",
    description:
      "Ask an AI about Ali Abdullah and the work on this site. It can look up public facts about projects and writing, and it can get things wrong.",
    path: "/chat",
  },
} as const;

export const PROJECT_SEO: Record<
  string,
  { title: string; description: string }
> = {
  "pentas-ai": {
    title: "Pentas AI — AI security agent with a policy gateway",
    description:
      "An AI security agent you talk to. Behind it: a Kali Linux box, a crew of sub-agents and a gateway that can say no. Ali Abdullah's final-year project.",
  },
  "code-muhafiz": {
    title: "Code Muhafiz — finds poisoned packages before you ship",
    description:
      "Finds poisoned packages in a project before you ship them. Rules and OSV.dev do the detection; a model only writes the explanation afterwards.",
  },
  "nsct-prompt-practice": {
    title: "NSCT Prompt Practice — timed prompts marked by rubric",
    description:
      "Write one prompt in 30 minutes. AI marks it against HEC's rubric. Unofficial timed practice for the prompt-writing task in NSCT 2027, not connected to HEC.",
  },
  maslasolve: {
    title: "MaslaSolve — report Lahore civic problems on a map",
    description:
      "Report potholes, garbage and broken lights in Lahore. People send a photo, text, or a voice note in Urdu, Roman Urdu or English, and pin it on a map.",
  },
  "spherex-drift": {
    title: "SPHEREx Drift — moving objects in infrared sky maps",
    description:
      "Spot things that move in infrared pictures of the sky. Stars stay put. Anything that moves or changes brightness stands out, and you can draw its trail.",
  },
  skillweave: {
    title: "SkillWeave — 227 skills drawn as a game skill tree",
    description:
      "227 rateable skills on one map, drawn like a game's skill tree. Rate what you know from one to five stars and the map unlocks what makes sense to learn next.",
  },
  "bas-click-karo": {
    title: "Bas Click Karo — a Pakistani mohalla you can click",
    description:
      "A Pakistani mohalla where everything does something when you click it. Built in two hours. 2nd place at GDG Chai and Code, 2026, by Ali Abdullah.",
  },
  "claude-code-commit-reviewer": {
    title: "Commit Reviewer — Claude Code reviews your git diff",
    description:
      "One command, and Claude Code reviews your changes before you push. It prints what could break, what to improve and what's fine. Works on staged changes.",
  },
  "hash-and-crack": {
    title: "Hash and Crack — password hashing lessons in a browser",
    description:
      "Interactive lessons on how passwords get cracked, and what salt does. Hash something with MD5, SHA-1, SHA-256, bcrypt or Argon2id and change how slow it is.",
  },
  "raf-sp-platform": {
    title: "RAF-SP Platform — agriculture assets across South Punjab",
    description:
      "Regional Agriculture Facilities for South Punjab. Departments record assets and staffing, provincial admins review the picture, and heads borrow resources.",
  },
  hisaabscore: {
    title: "HisaabScore — alternative credit scoring from transactions",
    description:
      "Alternative credit scoring for freelancers, gig workers and informal merchants, built from bills and everyday transactions, with PDF reports and finance chat.",
  },
};

/** Absolute URL for a path. Home is the origin with a trailing slash. */
export function canonicalUrl(path: string): string {
  if (!path || path === "/") return `${SITE_URL}/`;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${clean.replace(/\/index\/?$/, "/")}`;
}

export function seoTitle(
  title: string,
  kind: "project" | "article" = "project",
) {
  const base = title.replace(/\s+/g, " ").trim();
  if (/ali abdullah/i.test(base) && base.length >= 50 && base.length <= 60)
    return base;
  const named = /ali abdullah/i.test(base) ? base : `${base} — Ali Abdullah`;
  if (named.length >= 50 && named.length <= 60) return named;
  const padded =
    kind === "article"
      ? `${base} — writing by Ali Abdullah`
      : `${base} — a project by Ali Abdullah`;
  if (padded.length >= 50 && padded.length <= 60) return padded;
  const longer =
    kind === "article"
      ? `${base}: writing from Ali Abdullah's portfolio`
      : `${base}: a project from Ali Abdullah's portfolio`;
  if (longer.length >= 50 && longer.length <= 60) return longer;
  const extras =
    kind === "article"
      ? [
          `${base} — writing on aliabdullah.app`,
          `${base} by Ali Abdullah on aliabdullah.app`,
        ]
      : [
          `${base} — project on aliabdullah.app`,
          `${base} by Ali Abdullah on aliabdullah.app`,
        ];
  for (const extra of extras) {
    if (extra.length >= 50 && extra.length <= 60) return extra;
  }
  const filled = `${base} — Ali Abdullah personal portfolio page`;
  if (filled.length >= 50 && filled.length <= 60) return filled;
  if (padded.length <= 60)
    return padded.length >= 50 ? padded : extras[1]!.slice(0, 60);
  if (named.length <= 60) return named;
  const cut = named.slice(0, 57);
  const last = cut.lastIndexOf(" ");
  return `${(last > 40 ? cut.slice(0, last) : cut).trim()}…`;
}

export function seoDescription(
  ...parts: (string | undefined | null)[]
): string {
  const unique: string[] = [];
  for (const part of parts) {
    const value = part?.replace(/\s+/g, " ").trim();
    if (!value) continue;
    if (unique.some((seen) => seen.includes(value))) continue;
    const shorter = unique.findIndex((seen) => value.includes(seen));
    if (shorter >= 0) unique[shorter] = value;
    else unique.push(value);
  }
  let text = unique.join(" ").trim();
  const pads = [
    " From the portfolio of Ali Abdullah.",
    " Notes from Ali Abdullah on aliabdullah.app.",
    " Read more on aliabdullah.app.",
  ];
  for (const pad of pads) {
    if (text.length >= 140) break;
    if ((text + pad).length <= 160) text = `${text}${pad}`.trim();
  }
  while (text.length < 140) {
    const next = `${text} Ali Abdullah.`.trim();
    if (next.length > 160) break;
    text = next;
  }
  if (text.length <= 160) return text;
  const cut = text.slice(0, 160);
  const last = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf(" "));
  const clipped = (
    last >= 140 ? cut.slice(0, last) : cut.slice(0, 157)
  ).replace(/[.,;:]+$/, "");
  return `${clipped}.`;
}

export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  image,
  robots,
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  image?: { url: string; width?: number; height?: number; alt?: string };
  robots?: Metadata["robots"];
}): Metadata {
  const url = canonicalUrl(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    robots,
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: SITE_NAME,
      locale: "en_US",
      ...(image ? { images: [image] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(image ? { images: [image.url] } : {}),
    },
  };
}

export function isoDate(
  value: string | Date | undefined | null,
): string | undefined {
  if (!value) return undefined;
  if (value instanceof Date) return value.toISOString();
  const dotted = value.replaceAll(" · ", "-").replaceAll("·", "-");
  const parsed = new Date(dotted);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
}
