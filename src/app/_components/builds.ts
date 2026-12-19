export interface Build {
  title: string;
  desc: string;
  href: string;
  linkLabel: string;
  source: string;
  word?: string;
  gloss?: string;
  shot?: { src: string; alt: string; width: number; height: number };
  command?: string[];
}

const github = (repo: string) => `https://github.com/AliAbdullahpgr/${repo}`;

/** Projects that have no CMS write-up yet. These two get a full plate on the homepage. */
export const plateBuilds: Build[] = [
  {
    title: "Code Muhafiz",
    desc: "Scans a project for poisoned and vulnerable packages and explains what it finds. Built at Hacktoberfest Hack Day Multan.",
    href: "https://code-muhafiz.vercel.app",
    linkLabel: "Scan a repo",
    source: github("Code-Muhafiz"),
    word: "محافظ",
    gloss: "Muhafiz is Urdu for guardian.",
    shot: {
      src: "/work/code-muhafiz.webp",
      alt: "Code Muhafiz, with a form to scan a GitHub repo under the line Catch poisoned packages before they ship",
      width: 1800,
      height: 1125,
    },
  },
  {
    title: "Bas Click Karo",
    desc: "A Pakistani mohalla you can click around in. Built in two hours at a GDG Live Pakistan event.",
    href: "https://bas-click-karo.vercel.app",
    linkLabel: "Go click things",
    source: github("Bas-Click-Karo"),
    word: "بس کلک کرو",
    gloss: "Bas click karo is Urdu for just click.",
    shot: {
      src: "/work/bas-click-karo.webp",
      alt: "An illustrated street at dusk with a rickshaw, a chai stall, a cat and a big red button that says Isko mat dabana",
      width: 1800,
      height: 1125,
    },
  },
];

export const moreBuilds: Build[] = [
  {
    title: "NSCT Prompt Practice",
    desc: "Timed practice for the NSCT 2027 prompt-writing test, marked by AI against HEC's published rubric. Unofficial.",
    href: "https://nsct-prompt-practice.vercel.app",
    linkLabel: "Try a scenario",
    source: github("nsct-prompt-practice"),
    shot: {
      src: "/work/nsct-practice.webp",
      alt: "The NSCT practice page, listing what the 100 marks are for",
      width: 1600,
      height: 1000,
    },
  },
  {
    title: "SPHEREx Drift",
    desc: "Spot moving objects in infrared sky images. Our NASA Space Apps 2026 entry.",
    href: "https://spherex-drift.vercel.app",
    linkLabel: "Look at the sky",
    source: github("spherex-drift"),
    shot: {
      src: "/work/spherex-drift.webp",
      alt: "SPHEREx Drift playing infrared images of the star system WISE 0855 from 2010",
      width: 1600,
      height: 1000,
    },
  },
  {
    title: "SkillWeave",
    desc: "A map of 228 skills that shows what to learn next.",
    href: "https://skillweave-umber.vercel.app",
    linkLabel: "Open the map",
    source: github("skill-tree"),
    shot: {
      src: "/work/skillweave.webp",
      alt: "The SkillWeave map, with frontend skills from HTML to React joined by lines",
      width: 1600,
      height: 1000,
    },
  },
  {
    title: "Claude Code Commit Reviewer",
    desc: "Command-line tool that reviews your Git changes with Claude Code before you push.",
    href: github("Claude-Code-Commit-Reviewer"),
    linkLabel: "Get it on GitHub",
    source: github("Claude-Code-Commit-Reviewer"),
    command: [
      "review_claude_code",
      "review_claude_code --staged",
      "review_claude_code main",
    ],
  },
];
