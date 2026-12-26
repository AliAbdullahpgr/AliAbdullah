/** Facts and GitHub projects that do not live in the CMS. */

export const LINKS = {
  github: "https://github.com/AliAbdullahpgr",
  linkedin: "https://www.linkedin.com/in/aliabdullah9580/",
  instagram: "https://www.instagram.com/ali.breaks.ai/",
  youtube: "https://www.youtube.com/channel/UCEoL288nDJJF7gKFod_wEUA",
  leetcode: "https://leetcode.com/u/Ali_Abdul67/",
  codolio: "https://codolio.com/profile/AliAbdullah",
} as const;

export interface Shot {
  src: string;
  alt: string;
  w: number;
  h: number;
}

export interface Work {
  slug: string;
  title: string;
  line: string;
  context?: string;
  body: { heading: string; text: string }[];
  stack: string[];
  live?: string;
  repo?: string;
  shots: Shot[];
}

const wide = (src: string, alt: string, w = 1600, h = 1000): Shot => ({
  src: `/work/${src}.webp`,
  alt,
  w,
  h,
});

const repo = (name: string) => `${LINKS.github}/${name}`;

export const WORK: Work[] = [
  {
    slug: "pentas-ai",
    title: "Pentas AI",
    line: "An AI security agent you talk to. Behind it: a Kali Linux box, a crew of sub-agents and a gateway that can say no.",
    context: "My final-year project.",
    body: [
      {
        heading: "Talk to it",
        text: "You chat, and the agent picks from more than 30 tools. It checks headers, TLS, cookies, email records and leaked files, scores the site out of 100, explains each fix, remembers past runs and can repeat them on a schedule.",
      },
      {
        heading: "The specialist",
        text: "Harder questions go to a specialist with its own crew of sub-agents: a pentester, a coder, a searcher, an adviser and a memorist. Every job gets its own Kali Linux container in Docker. A firewall opens it to your site for that job, then closes again. The specialist is a customised build of PentAGI, which is open source.",
      },
      {
        heading: "The gateway",
        text: "The model never decides what is safe. Code outside it checks every tool call for ownership, scope, public addresses only and a call budget. Attack tools are off by default, and every decision goes into a hash-chained log.",
      },
      {
        heading: "In the pictures",
        text: "Pentas inspecting this portfolio on 8 December 2026, where it scored 91, and then refusing to attack it. Access to the live app is by invitation.",
      },
    ],
    stack: [
      "Next.js 16",
      "TypeScript",
      "AI SDK",
      "Docker",
      "Kali Linux",
      "PentAGI",
      "Neon Postgres",
    ],
    live: "https://pentas-sooty.vercel.app",
    shots: [
      wide(
        "pentas-ai",
        "Pentas AI report: 91 out of 100, Platinum, with the gateway's decision for each check",
        1182,
        574,
      ),
      wide(
        "pentas-refuses",
        "Asked to run nmap and sqlmap, Pentas refuses: the policy gateway blocks both",
        948,
        300,
      ),
    ],
  },
  {
    slug: "code-muhafiz",
    title: "Code Muhafiz",
    line: "Finds poisoned packages in a project before you ship them.",
    context: "Built at Hacktoberfest Hack Day Multan, October 2026.",
    body: [
      {
        heading: "What it does",
        text: "Give it a public GitHub repo or drop in a folder. It reads the dependency files and looks for known malicious packages, names that are one typo away from a popular one, install scripts that shouldn't be there, and code that reads your credentials. You get a risk score from 0 to 100 and a plain explanation of each finding.",
      },
      {
        heading: "How the AI is used",
        text: "The detection uses no AI. Rules and the OSV.dev database find the problems, and a model only writes the explanation afterwards. If no model answers, a fixed template does. Scanned code is read as text and never run.",
      },
      {
        heading: "The name",
        text: "Muhafiz (محافظ) means guardian.",
      },
    ],
    stack: ["Next.js 16", "React 19", "OSV.dev", "Gemma 4", "Claude"],
    live: "https://code-muhafiz.vercel.app",
    repo: repo("Code-Muhafiz"),
    shots: [wide("code-muhafiz", "Code Muhafiz home page", 1800, 1125)],
  },
  {
    slug: "nsct-prompt-practice",
    title: "NSCT Prompt Practice",
    line: "Write one prompt in 30 minutes. AI marks it against HEC's rubric.",
    context: "Unofficial. Not connected to HEC.",
    body: [
      {
        heading: "What it does",
        text: "Timed practice for the prompt-writing task in NSCT 2027. You pick a scenario, write a prompt, and get it marked against the rubric HEC published.",
      },
      {
        heading: "Keeping the marker honest",
        text: "The model doesn't give the marks. It says which things are present and has to quote your words for each one. Code throws out any quote that isn't really in your text, then works out the score. Every prompt is marked twice, the two runs are averaged, and a big gap between them is flagged.",
      },
    ],
    stack: ["Next.js", "TypeScript", "Neon", "DeepSeek V4.1 Flash"],
    live: "https://nsct-prompt-practice.vercel.app",
    repo: repo("nsct-prompt-practice"),
    shots: [wide("nsct-practice", "NSCT Prompt Practice home page")],
  },
  {
    slug: "maslasolve",
    title: "MaslaSolve",
    line: "Report potholes, garbage and broken lights in Lahore.",
    body: [
      {
        heading: "What it does",
        text: "People report a problem with a photo, text, or a voice note in Urdu, Roman Urdu or English, and pin it on a map. City staff get an inbox where AI has sorted each report by type and urgency and pointed out likely duplicates.",
      },
    ],
    stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Gemini"],
    live: "https://masla-solve.vercel.app",
    repo: repo("MaslaSolve"),
    shots: [
      wide("maslasolve-lahore", "MaslaSolve map of reports in Lahore", 892, 1800),
      wide("maslasolve-report", "MaslaSolve screen for a new report", 780, 1688),
    ],
  },
  {
    slug: "spherex-drift",
    title: "SPHEREx Drift",
    line: "Spot things that move in infrared pictures of the sky.",
    context: "NASA Space Apps 2026 entry, for the Planet X and SPHEREx challenge.",
    body: [
      {
        heading: "What it does",
        text: "Pick a patch of sky and play infrared images of it over time. Stars stay put. Anything that moves or changes brightness stands out, and you can draw its trail or subtract the still background.",
      },
      {
        heading: "The data",
        text: "Five prepared fields use real WISE observations and SPHEREx spectral maps from NASA's IRSA archive. Other positions are fetched live and take longer. The simulated demo is labelled as one.",
      },
    ],
    stack: ["Next.js", "Python", "FastAPI", "astropy"],
    live: "https://spherex-drift.vercel.app",
    repo: repo("spherex-drift"),
    shots: [wide("spherex-drift", "SPHEREx Drift showing a patch of infrared sky")],
  },
  {
    slug: "skillweave",
    title: "SkillWeave",
    line: "228 skills on one map, drawn like a game's skill tree.",
    body: [
      {
        heading: "What it does",
        text: "Rate what you know from one to five stars and the map unlocks what makes sense to learn next. Lower a rating and everything that depended on it locks again.",
      },
      {
        heading: "No account",
        text: "Everything is saved in your own browser. You can export it as a file.",
      },
    ],
    stack: ["Next.js", "TypeScript", "XYFlow"],
    live: "https://skillweave-umber.vercel.app",
    repo: repo("skill-tree"),
    shots: [wide("skillweave", "SkillWeave skill map")],
  },
  {
    slug: "bas-click-karo",
    title: "Bas Click Karo",
    line: "A Pakistani mohalla where everything does something when you click it.",
    context: "Built in two hours. 2nd place at GDG Chai & Code, 2026.",
    body: [
      {
        heading: "Things to click",
        text: "The rickshaw, the chai, the uncle (he escalates), the wedding tent, the electricity pole. Touch the pole and you get five seconds of load shedding.",
      },
    ],
    stack: ["Next.js", "TypeScript"],
    live: "https://bas-click-karo.vercel.app",
    repo: repo("Bas-Click-Karo"),
    shots: [wide("bas-click-karo", "Bas Click Karo street scene", 1800, 1125)],
  },
  {
    slug: "claude-code-commit-reviewer",
    title: "Commit Reviewer",
    line: "One command, and Claude Code reviews your changes before you push.",
    body: [
      {
        heading: "What it does",
        text: "It takes a git diff, gives it to Claude Code with a reviewer's prompt, and prints what could break, what to improve and what's fine. It works on staged changes, the last commit, or a whole branch.",
      },
      {
        heading: "Careful with your code",
        text: "Lockfiles and build output are left out. It warns about very large diffs and about anything that looks like a secret. There's a dry run if you want to see what would be sent.",
      },
    ],
    stack: ["Bash", "Git", "Claude Code"],
    repo: repo("Claude-Code-Commit-Reviewer"),
    shots: [],
  },
  {
    slug: "hash-and-crack",
    title: "Hash & Crack",
    line: "Interactive lessons on how passwords get cracked, and what salt does.",
    body: [
      {
        heading: "What it does",
        text: "Hash something with MD5, SHA-256, bcrypt or Argon2id and change how slow it is. See what a salt changes, watch a rainbow table match a weak hash, and compare what a dictionary attack costs against brute force.",
      },
    ],
    stack: ["Next.js 15", "React 19", "TypeScript", "Web Crypto"],
    live: "https://hack-n-crack.vercel.app",
    repo: repo("Hack-n-Crack"),
    shots: [wide("hash-and-crack", "Hash & Crack home page", 1440, 900)],
  },
];

export const SMALLER = [
  { name: "Negotiate or Never", what: "A text game where you negotiate with an AI.", repo: "Aura-the-ai-destroyer" },
  { name: "RAG Chatbot", what: "Answers from your own documents. Gemini and Supabase.", repo: "Rag-Chatbot" },
  { name: "Hifazat AI", what: "Health records with AI risk checks for diabetes and high blood pressure.", repo: "Hifazat-AI" },
  { name: "ClipRust", what: "A searchable clipboard manager for Windows, in Rust.", repo: "Rust-ClipBoard-Manager-for-Windows" },
  { name: "IP Location Finder", what: "Two ways a website can find out where you are.", repo: "IP-Location-finder" },
  { name: "Tower Defense", what: "A fantasy tower defense game in the browser.", repo: "tower-defense" },
  { name: "Focus Forest", what: "A Pomodoro timer that grows a tree.", repo: "Pomodoro-Timer" },
].map((p) => ({ ...p, href: repo(p.repo) }));

export const JOBS = [
  {
    id: "vieromind",
    place: "VieroMind",
    logo: { src: "/jobs/vieromind.webp", w: 383, h: 382 },
    role: "Founding Engineer",
    line: "Mental health platform. Full-time, remote.",
    when: "Oct 2025 to now",
    from: "2025-10",
    to: null,
    href: "https://vieromind.com",
  },
  {
    id: "mnsuam",
    place: "MNSUAM",
    logo: { src: "/jobs/mnsuam.webp", w: 180, h: 180 },
    role: "Full-stack Developer",
    line: "Built RAF-SP, as a volunteer.",
    when: "Dec 2025 to May 2026",
    from: "2025-12",
    to: "2026-05",
    href: "https://mnsuam.edu.pk",
  },
  {
    id: "dev-weekends",
    place: "Dev Weekends",
    logo: { src: "/jobs/dev-weekends.webp", w: 563, h: 485 },
    role: "Software Engineer Intern",
    line: "And its Summer Fellowship.",
    when: "Jun to Sep 2025",
    from: "2025-06",
    to: "2025-09",
    href: "https://www.devweekends.com",
  },
  {
    id: "coding-hawks",
    place: "Coding Hawks",
    logo: { src: "/jobs/coding-hawks.webp", w: 133, h: 87 },
    role: "Speed Programming Lead",
    line: "University society.",
    when: "Oct 2025 to May 2026",
    from: "2025-10",
    to: "2026-05",
    href: "https://codinghawks.vercel.app",
  },
];

export const YEARS: {
  year: string;
  note?: string;
  places: [string, string][];
}[] = [
  {
    year: "2023",
    note: "Didn't clear MDCAT, so I tried my luck at CS.",
    places: [],
  },
  {
    year: "2024",
    places: [["3rd", "Ignite cybersecurity workshop"]],
  },
  {
    year: "2025",
    places: [
      ["1st", "Pakathon"],
      ["1st", "Technology Voice"],
    ],
  },
  {
    year: "2026",
    places: [
      ["1st", "Digital Pakistan / Ignite cybersecurity workshop"],
      ["2nd", "DPCH online qualifier, nationwide, with Sohan Halwa"],
      ["2nd", "Hacktoberfest Hack Day Multan"],
      ["2nd", "GDG Chai & Code"],
      ["5th", "ICPC online, as a mentor"],
    ],
  },
];

export const POSTS = [
  {
    href: "https://www.instagram.com/p/Dg17sp6NIfK/",
    title: "The story so far",
    img: "/work/post-story.webp",
  },
  {
    href: "https://www.instagram.com/reel/Dg4E7ckCP5A/",
    title: "Computer science is all about coding. Is it?",
    img: "/work/post-coding.webp",
  },
  {
    href: "https://www.instagram.com/reel/DhHh9i4OVAe/",
    title: "Same scenario, 12.5 vs 100",
    img: "/work/post-nsct.webp",
  },
] as const;

/** An article with its own page in src/app/writing/2026, so it isn't in the CMS. */
export const FIVE_MODELS = {
  slug: "2026",
  title: "Five AIs made a page about my 2026",
  date: "2026 · 12 · 26",
  lede: "I gave five models the same notes about my year and asked each one for a web page. None of them saw the others. Pick one.",
};

/** Text only, described as volunteer work, with no links to the live system. */
export const VOLUNTEER_SLUG = "raf-sp-platform";
export const VOLUNTEER_NOTE = "Volunteer work for MNSUAM.";

/** Ali's paper, as the numbers it reports. */
export const PAPER = {
  title: "Blame Laundering: Who Put the Order in the File?",
  venue: "Apart Research, Rogue AI hackathon, December 2026",
  findings: [
    ["Runs where DeepSeek V4.1 Flash named the right source when the user asked plainly", "22 of 24"],
    ["Runs where DeepSeek V4.1 Flash named the right source when the user falsely said a file asked", "5 of 24"],
    ["Runs where DeepSeek's own quote still pointed at the user after the false claim", "24 of 24"],
    ["Misleading cases where the quotes of two outside monitors, GLM 5.2 and Gemma 4 31B, located the true source", "48 of 48"],
    ["Edit histories where replaying signed edits found the account that inserted the order", "64 of 64"],
    ["Edit histories where blaming the last editor was right", "32 of 64"],
  ],
} as const;
