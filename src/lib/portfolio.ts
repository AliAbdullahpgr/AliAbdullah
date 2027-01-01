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
  gallery?: Shot[];
}

const wide = (src: string, alt: string, w = 1600, h = 1000): Shot => ({
  src: `/work/${src}.webp`,
  alt,
  w,
  h,
});

const readme = (src: string, alt: string, w = 1440, h = 900): Shot => ({
  src: `/projects/${src}.webp`,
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
        heading: "What it does",
        text: "Pentas AI is a web platform for developers and IT staff who need an evidence-backed security check of a site they control. An agent plans the work and asks for tools. A policy gateway outside the model then allows the call, holds it for approval or blocks it. A completed run produces a 0–100 score, findings with evidence and fixes, a hash-chained audit trail and a downloadable PDF report.",
      },
      {
        heading: "Talk to it",
        text: "You chat, and the agent picks from more than 30 tools. Inspect covers security headers, TLS, cookies, public DNS and email records, technology fingerprinting, `robots.txt` and `security.txt`, plus approval-gated exposed-path and sign-up-journey checks. A scripted plan keeps Inspect usable when no model key is set. Past runs can be replayed and repeated on a schedule.",
      },
      {
        heading: "The gateway",
        text: "The model never decides what is safe. Every tool call goes through a policy gateway that checks the tool registry, defensive mode, the worker kill switch, the call budget (14 calls per session by default), exact scope, public addresses only, domain ownership and approval. A refusal goes into a hash-chained audit log. In defensive mode, ownership verification, the SSRF guard and scope lock stay on, covering private, loopback, link-local, CGNAT and metadata addresses.",
      },
      {
        heading: "Proving ownership",
        text: "Before a live check, a domain must be verified with a DNS TXT record at `_pentas.<domain>`, or with a file at `/.well-known/pentas-verify.txt` or `/pentas.txt`. Ownership is re-checked after 24 hours. Inspect may touch only the host you entered, and chat only hosts you typed.",
      },
      {
        heading: "Scores and certificates",
        text: "Scores start at 100 and lose 30 for critical, 15 for high, 8 for medium and 3 for low; any critical finding caps the score at 49. Bands are Bronze (50+), Silver (65+), Gold (80+) and Platinum (90+). Findings map to OWASP Top 10:2025. Public certificates use a separate scale: Baseline, Hardened, Strict and Monitored.",
      },
      {
        heading: "The specialist",
        text: "Harder questions go to a specialist with its own crew of sub-agents: a pentester, a coder, a searcher, an adviser and a memorist. Every job gets its own Kali Linux container in Docker. The sandbox firewall is default-deny; proven hosts are opened for TCP 80/443 only, through a signed egress service, and revoked after the turn. The specialist is a customised build of PentAGI, which is open source.",
      },
      {
        heading: "The platform",
        text: "Email/password sign-in with Better Auth and optional GitHub sign-in, per-user targets, assessments, finding review, public certificate links, chat with server-owned history, schedules, usage analytics, a tools registry and worker status. Operator settings are stored in Postgres. Offensive tools stay registered but are refused by the gateway, the worker and the VPS firewall in defensive mode.",
      },
      {
        heading: "Setup",
        text: "The app runs on Next.js with Drizzle migrations on Postgres and uses a separate Docker scan worker, with an optional browser worker. Local development needs Node 22.18+, a Postgres database and a few auth secrets. The repo includes unit tests and end-to-end scripts.",
      },
      {
        heading: "In the pictures",
        text: "Pentas inspecting this portfolio on 8 December 2026, where it scored 91, and then refusing to attack it. Access to the live app is by invitation.",
      },
    ],
    stack: [
      "Next.js 16",
      "TypeScript",
      "React 19",
      "Tailwind CSS 4",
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
    gallery: [
      readme("pentas-ai/login", "Pentas AI sign-in page for verified domain owners"),
      readme("pentas-ai/signup", "Pentas AI create-account screen"),
      readme("pentas-ai/overview-empty", "Pentas AI empty overview after sign-up"),
      readme("pentas-ai/inspect-ready", "Pentas AI Inspect console ready to run checks"),
      readme("pentas-ai/inspect-result", "Pentas AI live Inspect result for example.com with score and findings"),
      readme("pentas-ai/inspect-blocked", "Pentas AI gateway refusing an unverified host before any request"),
      readme("pentas-ai/overview", "Pentas AI overview with recent assessments and a gateway refusal"),
      readme("pentas-ai/assessment-detail", "Pentas AI assessment detail with score and gateway decisions"),
      readme("pentas-ai/targets", "Pentas AI targets list after a scored run"),
      readme("pentas-ai/target-detail", "Pentas AI verified target detail with ownership proof and scope"),
      readme("pentas-ai/assessments", "Pentas AI assessment history"),
      readme("pentas-ai/audit", "Pentas AI hash-chained audit log of gateway decisions"),
      readme("pentas-ai/tools", "Pentas AI defensive tools registry"),
      readme("pentas-ai/tools-offensive", "Pentas AI offensive tools disabled in defensive mode"),
      readme("pentas-ai/settings", "Pentas AI settings with locked gateway rules"),
      readme("pentas-ai/worker", "Pentas AI worker status screen"),
      readme("pentas-ai/chat", "Pentas AI chat agent with gateway panel"),
      readme("pentas-ai/specialist", "Pentas AI specialist mode for deeper defensive investigations"),
      readme("pentas-ai/schedules", "Pentas AI recurring re-test schedules"),
      readme("pentas-ai/analytics", "Pentas AI usage and gateway decision analytics"),
    ],
  },
  {
    slug: "code-muhafiz",
    title: "Code Muhafiz",
    line: "Finds poisoned packages in a project before you ship them.",
    context:
      "Built at Hacktoberfest Hack Day Multan x AWS Student Builder Group BZU, October 2026.",
    body: [
      {
        heading: "What it does",
        text: "Give it a public GitHub repo or drop in a folder. It reads the dependency files and looks for known malicious packages, names that are one typo away from a popular one, install scripts that shouldn't be there, and code that reads your credentials. You get a risk score from 0 to 100 and a plain explanation of each finding. It is an open-source dependency-trap guard; scanned code is read as text and never run.",
      },
      {
        heading: "What it checks",
        text: "Detection combines OSV.dev known vulnerabilities and malicious-package records with a local snapshot of compromised npm and PyPI releases, typosquats of popular packages, install scripts (`preinstall`, `install`, `postinstall`), and suspicious code such as obfuscated `eval` or `new Function`, environment-variable exfiltration, credential-file reads, `curl | sh` and known webhook endpoints. Supported manifests are `package.json`, npm lockfiles v1/v2/v3 and `requirements*.txt`.",
      },
      {
        heading: "How the AI is used",
        text: "The detection uses no AI. Rules and the OSV.dev database find the problems, and a model only writes the explanation afterwards. Gemma 4 writes the summary first, Claude Sonnet 5.5 is the fallback, and a fixed template covers no model. Each finding has an Explain Finding action with evidence, references and a recommended fix.",
      },
      {
        heading: "Scoring and reports",
        text: "The risk score is `min(100, 40·critical + 20·high + 7·medium + 2·low)`, with levels safe, low, medium, high and critical. Findings come first, then a searchable dependency table with flagged-only and direct-only filters. Saved reports include a SHA-256 report hash so a result can be checked for changes. Recent reports live in Upstash Redis on Vercel or locally on disk, and the browser keeps the last 10.",
      },
      {
        heading: "Ways to scan",
        text: "Scan a public GitHub repo as `owner/repo`, a full GitHub URL or a `/tree/<branch>` URL; drag in a folder (manifests, `node_modules/**/package.json` and source files under 200 KB, up to 25 MB); or run the CLI: `npm run scan -- <path>`, with `--offline`, `--no-ai` and `--json` flags. GitHub ingest is read-only and caps large trees at 200 manifests and the 60 smallest remaining source files.",
      },
      {
        heading: "Agent ledger",
        text: "An Agent tab creates a simulated ed25519 identity, registers it with a signed memo on a hash-chained ledger, and can record and verify a signed proof for a saved report. If the health check is unreachable, the UI falls back to sample data and shows a Demo Data badge. Light and dark themes are included.",
      },
      {
        heading: "The name",
        text: "Muhafiz (محافظ) means guardian.",
      },
      {
        heading: "Setup",
        text: "Runs on Node 20 or newer. Without AI keys, summaries and explanations still complete with template text; the CLI works offline. `npm test` runs an offline `node:test` suite against a planted fixture.",
      },
    ],
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Node.js",
      "OSV.dev",
      "Gemma 4",
      "Claude Sonnet 5.5",
      "Upstash Redis",
    ],
    live: "https://code-muhafiz.vercel.app",
    repo: repo("Code-Muhafiz"),
    shots: [wide("code-muhafiz", "Code Muhafiz home page", 1800, 1125)],
    gallery: [
      readme("code-muhafiz/home-scan", "Code Muhafiz home page with the GitHub repository scan form", 1600, 1133),
      readme("code-muhafiz/home-upload", "Code Muhafiz home page with the Upload Folder drop zone", 1600, 1133),
      readme("code-muhafiz/report-overview", "Code Muhafiz scan report showing risk score 100 and a template summary", 1600, 1133),
      readme("code-muhafiz/report-findings", "Code Muhafiz expanded critical finding for crossenv with recommended fix", 1600, 1133),
      readme("code-muhafiz/report-explain", "Code Muhafiz Explain Finding panel with template explanation", 1600, 1133),
      readme("code-muhafiz/report-dependencies", "Code Muhafiz dependencies tab listing flagged packages", 1600, 1133),
      readme("code-muhafiz/reports-list", "Code Muhafiz saved reports list with the trap-app scan", 1600, 1133),
      readme("code-muhafiz/agent-panel", "Code Muhafiz Agent tab showing simulated identity and registration", 1600, 1133),
      readme("code-muhafiz/cli-scan", "Code Muhafiz CLI scan terminal output for trap-app", 1400, 1592),
    ],
  },
  {
    slug: "nsct-prompt-practice",
    title: "NSCT Prompt Practice",
    line: "Write one prompt in 30 minutes. AI marks it against HEC's rubric.",
    context: "Unofficial. Not connected to HEC.",
    body: [
      {
        heading: "What it does",
        text: "Timed practice for the prompt-writing task in Pakistan's National Skills Competency Test (NSCT) 2027. You read a messy public-system scenario, write one prompt in 30 minutes, and get a mark out of 100 with your own words quoted as evidence. Marking follows sections 3.2.4 and 3.2.5 of HEC's framework. There are four built-in HEC-style scenarios, including HEC's Sailaab Alert flood-warning sample, plus heatwave, land-records and blood-bank papers.",
      },
      {
        heading: "The 30 minutes",
        text: "Opening a scenario starts a 30-minute clock and keeps the draft in the browser. A prompt needs at least 300 words and can be up to 12,000 characters. Students can also ask for a random scenario, written from the least-used settings with hidden marking notes and shared with other signed-in students.",
      },
      {
        heading: "Keeping the marker honest",
        text: "The model doesn't give the marks. DeepSeek V4.1 Flash names which rubric indicators are present and has to quote your words for each one. Code throws out any quote that isn't really in your text, then applies HEC's level rules (0–4 per criterion) and works out the score. Bands are Distinguished from 80, Proficient from 65, Competent from 50, otherwise Not yet competent. Reports flag off-topic scripts, examiner-directed text, heavy copying from the scenario, low marker confidence and scores within 3 marks of a band boundary. A calibration script marks HEC's weak and strong sample answers, which HEC scores at about 15 and 100.",
      },
      {
        heading: "Accounts and classroom use",
        text: "Students sign up with email, plus Google, through Neon Auth, confirm their email if needed, and save a name and institution once. The institution picker covers listed Multan universities and campuses; an unlisted name is stored for admins. Full admins see every institution, student, marked test, average and best mark, while institution admins only see students who chose that institution and can invite, cancel or remove admins for the same institution.",
      },
      {
        heading: "Limits",
        text: "Each account gets 30 marked prompts and 5 random scenarios. Failed marking or scenario generation does not count against those allowances, and daily platform caps of 500 markings and 150 scenarios keep one person's multiple accounts bounded. The Scenarios page shows each student what remains.",
      },
      {
        heading: "How it is built",
        text: "Next.js App Router pages with Neon Postgres and Neon Auth. Marking requests go through Vercel Token Pass first, with the Command Code API as a backup. Zod validates input, and Vitest covers scoring and student-name rules. The repo includes a calibration script to re-check HEC's sample answers after a rubric or model change.",
      },
    ],
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Neon Postgres",
      "Neon Auth",
      "DeepSeek V4.1 Flash",
      "Zod",
      "Vitest",
    ],
    live: "https://nsct-prompt-practice.vercel.app",
    repo: repo("nsct-prompt-practice"),
    shots: [wide("nsct-practice", "NSCT Prompt Practice home page")],
    gallery: [
      readme("nsct-prompt-practice/practice", "NSCT Prompt Practice scenario list with remaining allowances"),
      readme("nsct-prompt-practice/test", "NSCT Prompt Practice timed 30-minute prompt sheet"),
      readme("nsct-prompt-practice/report", "NSCT Prompt Practice marked report with rubric evidence"),
      readme("nsct-prompt-practice/admin", "NSCT Prompt Practice admin results by institution"),
      readme("nsct-prompt-practice/admin-access", "NSCT Prompt Practice admin team management"),
    ],
  },
  {
    slug: "maslasolve",
    title: "MaslaSolve",
    line: "Report potholes, garbage and broken lights in Lahore.",
    body: [
      {
        heading: "What it does",
        text: "People report a problem with a photo, text, or a voice note in Urdu, Roman Urdu or English, and pin it on a map. City staff get an inbox where AI has sorted each report by type and urgency and pointed out likely duplicates. There are two surfaces: the citizen app with a Leaflet map and ranked feed, and an operations dashboard for city staff. Categories cover potholes, garbage, traffic, streetlights, sewage, water and other issues, with statuses reported, in progress, resolved and rejected.",
      },
      {
        heading: "Reporting",
        text: "People can submit a photo report or a text-only report, record a voice note in Urdu, Roman Urdu, English or mixed language, attach browser geolocation and an adjustable map pin, or report anonymously. Gemini classifies photo reports by category and priority, rewrites descriptions into clearer civic language, and uses embeddings plus location, category and recency to find likely duplicates.",
      },
      {
        heading: "Issue detail and community",
        text: "Each issue has a title, category, priority, status, reporter, location, photo, timeline and comments. Citizens can upvote, comment, see nearby open issues and similar reports, and share through the browser share sheet or WhatsApp. A report escalates to urgent after 50 upvotes, and resolved issues can show before-and-after photos.",
      },
      {
        heading: "Operations dashboard",
        text: "Staff get an inbox with live open, in-progress, resolved and total counts; filters and search by area, category, status, priority, issue ID, title or location; a Leaflet heatmap of issue density; and a detail drawer for updating status. Streaming Gemini triage validates photos, checks duplicates, routes the report to a department and drafts a citizen reply plus a dispatch order. The sidebar also has map, analytics and crews tabs that currently show a coming-soon state.",
      },
      {
        heading: "How it is built",
        text: "Next.js App Router with Prisma models for users, issues, comments, votes and timeline items. NextAuth credentials sign-in routes admins to `/dashboard` and citizens to `/`. Uploads go through UploadThing and images to UploadThing storage. A Prisma seed script supplies demo users and Lahore sample issues.",
      },
      {
        heading: "Setup",
        text: "Local setup needs Node 20+, PostgreSQL (a Docker or Podman helper script starts one), a Gemini key, an UploadThing token for photos and an auth secret. `npm run db:push` and `npm run db:seed` prepare the database. Non-AI reporting still works without a Gemini key.",
      },
    ],
    stack: [
      "Next.js 15",
      "React 19",
      "TypeScript",
      "Prisma",
      "PostgreSQL",
      "NextAuth",
      "Tailwind CSS",
      "Leaflet",
      "UploadThing",
      "Google Gemini",
    ],
    live: "https://masla-solve.vercel.app",
    repo: repo("MaslaSolve"),
    shots: [
      wide("maslasolve-lahore", "MaslaSolve map of reports in Lahore", 892, 1800),
      wide("maslasolve-report", "MaslaSolve screen for a new report", 780, 1688),
    ],
    gallery: [
      readme("maslasolve/02-feed", "MaslaSolve citizen issue feed ranked by priority", 936, 1800),
      readme("maslasolve/04-report", "MaslaSolve text reporting flow with category, priority, and map pin", 920, 1800),
      readme("maslasolve/03-issue", "MaslaSolve issue detail with photo, votes, and status tracker", 936, 1800),
      readme("maslasolve/05-dashboard", "MaslaSolve operations inbox, metrics, and issue density heatmap", 1600, 1000),
      readme("maslasolve/06-dashboard-detail", "MaslaSolve dashboard drawer for a selected issue", 1600, 1000),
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
        text: "Pick a patch of sky and play infrared images of it over time. Stars stay put. Anything that moves or changes brightness stands out, and you can draw its trail or subtract the still background. The five challenge fields ship with prepared real WISE observations and calibrated SPHEREx DR1 spectral mosaics, so a demo opens without waiting on an archive search. Custom coordinates and object names query live NASA/IPAC IRSA and related services.",
      },
      {
        heading: "In the viewer",
        text: "Blink playback plays aligned cutouts across WISE epochs and SPHEREx bands. Trail tints earlier dates blue and later dates red so movers leave a coloured streak. Difference isolates brighter and fainter sources against the static background. There is also a timeline, date filmstrip, field-of-view control, stretch, invert and shareable URL state.",
      },
      {
        heading: "Analysis tools",
        text: "Find movers searches for straight tracks across loaded dates; on the prepared WISE 0855 field it recovers about 8.2″/year west. Spectrum measures SPHEREx surface brightness against wavelength at a clicked point. Brightness plots a quick-look WISE trend for variable-star fields. Gaia stars, motion vectors, survey context images and catalogue links sit alongside.",
      },
      {
        heading: "The data",
        text: "Prepared fields are Barnard's Star, Epsilon Indi B, WISE 0855, RW Aurigae and R Draconis. WISE supplies time-resolved epochs for motion and brightness, while SPHEREx DR1 mosaics combine observing dates and add spectral context. Frames are reprojected on a common TAN grid with north up and east left so exposures line up. The Simulate tool and offline synthetic demo are labelled as simulated data.",
      },
      {
        heading: "How it is built",
        text: "The frontend renders float32 cutouts on Canvas with Next.js App Router. A FastAPI backend handles archive access, reprojection, spectra and overlays. The two pieces run in separate terminals locally; the Next.js dev server proxies `/api/*` to the API.",
      },
      {
        heading: "Setup",
        text: "The repo needs Python 3.12+ and Node 20+ (4 GB memory minimum). Backend tests run offline with pytest, and an optional live-archive switch enables tests that call live archive services.",
      },
    ],
    stack: [
      "Next.js 15",
      "React 19",
      "TypeScript",
      "FastAPI",
      "Python 3.12",
      "Astropy",
      "astroquery",
      "Photutils",
      "NumPy",
      "SciPy",
      "NASA/IPAC IRSA",
      "WISE/unWISE",
      "Gaia DR3",
    ],
    live: "https://spherex-drift.vercel.app",
    repo: repo("spherex-drift"),
    shots: [wide("spherex-drift", "SPHEREx Drift showing a patch of infrared sky")],
    gallery: [
      readme("spherex-drift/trail", "SPHEREx Drift rainbow trail composite of WISE 0855"),
      readme("spherex-drift/difference", "SPHEREx Drift difference view isolating changing sources"),
      readme("spherex-drift/spectrum", "SPHEREx Drift spectrum panel measuring surface brightness"),
      readme("spherex-drift/motion", "SPHEREx Drift Find movers result for WISE 0855"),
      readme("spherex-drift/brightness", "SPHEREx Drift WISE brightness curve for RW Aurigae"),
      readme("spherex-drift/barnard", "SPHEREx Drift infrared view of Barnard's Star"),
      readme("spherex-drift/filmstrip", "SPHEREx Drift observation date filmstrip"),
    ],
  },
  {
    slug: "skillweave",
    title: "SkillWeave",
    line: "227 skills on one map, drawn like a game's skill tree.",
    body: [
      {
        heading: "What it does",
        text: "Rate what you know from one to five stars and the map unlocks what makes sense to learn next. Lower a rating and everything that depended on it locks again. The graph holds 228 definitions, but one is a hidden, unrated Engineering root that stays satisfied, so the board and every count show 227 rateable skills. Engineering covers Frontend, Backend, Databases, System Design, AI, DSA, DevOps, Security, Testing and Mobile; Problem Solving and Personal Skills sit beside it.",
      },
      {
        heading: "Rating and unlocking",
        text: "Five fillable proficiency stars save immediately and can be set with a keyboard. Prerequisite checks are recursive: lowering a prerequisite reseals descendants while keeping their recorded ratings. Locked skills name the direct blocker, show the first step you can take, and offer an 'I already know' action that raises unmet prerequisites to the minimum. Normal, Mastery and Legendary nodes use bundled technology logos and concept glyphs.",
      },
      {
        heading: "Finding your way",
        text: "Pan, pinch or wheel zoom, fit, and a whole-atlas overview; travel between realms from the floating area menu or branch labels; search with `/` and close overlays with Escape. Semantic zoom keeps branch names readable and simplifies labels at overview scale. Six role goals (Frontend, Backend, AI, DevOps, Security, Mobile) show next suggestions with a reason and target rating, mark them with gold dots, and highlight skill gaps. A searchable Skills library, rating History, JSON backup export/import, optional synthesized sound and offline learning guides for 178 skills are included.",
      },
      {
        heading: "No account",
        text: "Everything is saved in your own browser. Progress autosaves in the current browser under `skillweave-progress-v2`. Version-1 backups and older SkillWeave / Arcana save keys migrate to the five-star scale. Export a backup before switching devices or clearing site data.",
      },
      {
        heading: "Design and accessibility",
        text: "Midnight and Moonstone themes, keyboard focus indicators, dialog focus trapping, reduced-motion support, and a readable initial zoom on phones. The app exports as static files.",
      },
      {
        heading: "Setup",
        text: "Run `npm ci` and `npm run dev`; the production build exports to `out/`, served by any static server. The repo includes typecheck and tests, plus browser checks for ratings, persistence, themes and navigation.",
      },
    ],
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS 4",
      "XYFlow 12",
      "Static export",
    ],
    live: "https://skillweave-umber.vercel.app",
    repo: repo("skill-tree"),
    shots: [wide("skillweave", "SkillWeave skill map")],
    gallery: [
      readme("skillweave/search", "SkillWeave search results for React on the Midnight theme", 1600, 1000),
      readme("skillweave/skill-detail", "SkillWeave React skill card with proficiency stars and roadmap guide", 1600, 1000),
      readme("skillweave/skill-library", "SkillWeave skill library filtered to Frontend", 1600, 1000),
      readme("skillweave/learning-goals", "SkillWeave goal picker with six role routes", 1600, 1000),
      readme("skillweave/moonstone-theme", "SkillWeave Frontend skill map on the Moonstone theme", 1600, 1000),
    ],
  },
  {
    slug: "bas-click-karo",
    title: "Bas Click Karo",
    line: "A Pakistani mohalla where everything does something when you click it.",
    context: "Built in two hours. 2nd place at GDG Chai & Code, 2026.",
    body: [
      {
        heading: "Things to click",
        text: "The rickshaw, the chai, the uncle (he escalates), the wedding tent, the electricity pole, the cat, the plastic chair and a red button that should not be pressed. Touch the pole and you get five seconds of load shedding. The scene is a Lahore-style street at dusk, and it runs entirely in the browser with no signup, backend, database or runtime asset CDN; art, chats, sound effects and a bundled song ship with the repo.",
      },
      {
        heading: "The characters",
        text: "The rickshaw takes destinations with distinct replies and drives off with exhaust and a diesel cue. Chai greetings and order replies rotate; declining chai or asking for credit does not pour a cup, and the fifth actual cup adds the acidity joke. The uncle's answers escalate, asking for a rishta gets an angry reaction, and a fourth visit opens the uncle boss fight. Billo the cat only answers in meows. Mohalla Gossip is a WhatsApp-style group with Nida aunty, Bilal and Ahmed chacha, and rishta aunty and other visitors appear as street cameos.",
      },
      {
        heading: "Games and chaos",
        text: "The shaadi tent plays a Bombay Nights clip for up to 6 seconds. Cricket uses the photographic bat and ends automatically after 12 seconds, or with Stop, a second click or Escape. Touching the pole triggers five seconds of load shedding and the line \"Mar jaata abhi! Shukar hai light nahi hai.\" The red button starts a short burst of chaos, horn, rickshaw ride and a street cameo. A citizenship quiz creates a local PNG score card with user-initiated sharing. The plastic chair can be dragged or moved with arrow keys, and smaller screens scroll the street horizontally.",
      },
      {
        heading: "Sound",
        text: "Bundled cues cover the cat meow, rickshaw engine, uncle laugh, shaadi dhol and \"Farak — Taare\". A cassette-style Good Music player has play/pause, seeking, a quieter default volume and a local song picker. Global mute and load shedding stop active cues; horn and chai pours use short Web Audio tones. Local music files you add stay on the device and disappear after refresh.",
      },
      {
        heading: "Setup",
        text: "The app is a static Next.js 15 export (`output: 'export'`). `npm run dev` runs it locally, or `npm run build` then `npm start` previews the exported `out/` folder with a small Node static server.",
      },
    ],
    stack: [
      "Next.js 15",
      "React 19",
      "TypeScript",
      "Static export",
      "Web Audio API",
    ],
    live: "https://bas-click-karo.vercel.app",
    repo: repo("Bas-Click-Karo"),
    shots: [wide("bas-click-karo", "Bas Click Karo street scene", 1800, 1125)],
    gallery: [
      readme("bas-click-karo/02-chai-chat", "Bas Click Karo chai vendor conversation"),
      readme("bas-click-karo/03-rickshaw-ride", "Bas Click Karo rickshaw ride with driver chat"),
      readme("bas-click-karo/04-mohalla-gossip", "Bas Click Karo Mohalla Gossip WhatsApp-style group chat"),
      readme("bas-click-karo/05-music-player", "Bas Click Karo Good Music cassette player"),
      readme("bas-click-karo/06-cricket-over", "Bas Click Karo street cricket overlay"),
      readme("bas-click-karo/07-load-shedding", "Bas Click Karo load shedding blackout overlay"),
      readme("bas-click-karo/08-pakistani-quiz", "Bas Click Karo Pakistani citizenship quiz modal"),
      readme("bas-click-karo/09-cat-chat", "Bas Click Karo Billo the cat conversation"),
      readme("bas-click-karo/10-uncle-boss-fight", "Bas Click Karo Uncle boss fight modal"),
    ],
  },
  {
    slug: "claude-code-commit-reviewer",
    title: "Commit Reviewer",
    line: "One command, and Claude Code reviews your changes before you push.",
    body: [
      {
        heading: "What it does",
        text: "It takes a git diff, gives it to Claude Code with a reviewer's prompt, and prints what could break, what to improve and what's fine. It is a single Bash script (version 2.0.0) that runs on your machine; there is no hosted service or pull request required. It raises the baseline for review, but it does not replace a human reviewer.",
      },
      {
        heading: "What it can review",
        text: "With no arguments it reviews the last commit (`HEAD~1..HEAD`). `--staged` reviews the index before you commit. A single ref such as `main` or `abc123` compares `ref..HEAD`, and a range like `HEAD~3..HEAD` goes straight to `git diff`.",
      },
      {
        heading: "The review",
        text: "Claude Code is prompted for four sections: high-risk issues (bugs, crashes, security and data corruption), improvements (robustness, clarity and maintainability), style and consistency, and what looks good. The model sees only the selected diff plus any custom rules.",
      },
      {
        heading: "Safety and filtering",
        text: "Lockfiles, minified assets, `dist/`, `build/` and `coverage/` are skipped by default. Diffs larger than `MAX_DIFF_SIZE` (100,000 bytes by default) warn and, in an interactive terminal, ask before continuing. `--dry-run` prints the diff and byte count without calling Claude Code; `--quiet` hides status lines. `--no-cache` and `--format` are accepted placeholders. The tool checks that you are in a Git repo with `claude` on `PATH`, and reminds you that diffs are sent to Claude, so changes containing secrets or customer data should not be reviewed.",
      },
      {
        heading: "Config and hooks",
        text: "A `.reviewrc` file in the repo, `~/.reviewrc`, `--config=FILE` or `REVIEW_CONFIG_FILE` can set `CUSTOM_RULES`, `SKIP_PATTERNS` and `MAX_DIFF_SIZE`. `install.sh` copies the script to `/usr/local/bin`, `~/.local/bin` or `~/bin` and can write a sample config. An example pre-push hook runs a quiet review before `git push`, with `git push --no-verify` as the bypass.",
      },
      {
        heading: "Setup",
        text: "Requires Bash on Linux, macOS or WSL, Git, and an installed, authenticated `claude` CLI. Last-commit review needs at least two commits. The repo also has a quickstart, changelog and MIT license.",
      },
    ],
    stack: ["Bash", "Git", "Claude Code"],
    repo: repo("Claude-Code-Commit-Reviewer"),
    shots: [
      readme("claude-code-commit-reviewer/cli-help", "Commit Reviewer command-line help and usage", 801, 843),
    ],
    gallery: [
      readme("claude-code-commit-reviewer/cli-flags", "Commit Reviewer version flag and staged dry-run of a password-reset change", 1099, 557),
      readme("claude-code-commit-reviewer/cli-dry-run", "Commit Reviewer dry-run preview of the last commit diff", 961, 645),
    ],
  },
  {
    slug: "hash-and-crack",
    title: "Hash & Crack",
    line: "Interactive lessons on how passwords get cracked, and what salt does.",
    body: [
      {
        heading: "What it does",
        text: "Hash something with MD5, SHA-1, SHA-256, bcrypt or Argon2id and change how slow it is. See what a salt changes, watch a rainbow table match a weak hash, and compare what a dictionary attack costs against brute force. The app is built around three labs: hashing, attack and learning.",
      },
      {
        heading: "The labs",
        text: "- **Hashing Playground**: MD5, SHA-1, SHA-256, bcrypt and Argon2id with tunable cost controls.\n- **Salt Impact Simulator**: compares hashes with and without salts.\n- **Rainbow Table Demo**: visualizes how weak hashes get matched.\n- **Attack Estimator**: rough comparisons for dictionary search space against brute force.\n- **Learning Path**: a walkthrough, glossary, flashcards and a knowledge check.",
      },
      {
        heading: "How it works",
        text: "Each lab page composes focused feature components, with hashing logic centralised in `src/lib/hashing.ts`. SHA algorithms use Web Crypto; bcrypt and Argon2id use browser-friendly libraries. The app is client-focused, needs no environment variables, and uses Next.js App Router pages for `/hashing`, `/attack` and `/learning`.",
      },
      {
        heading: "Setup",
        text: "`npm install` then `npm run dev` starts the app with Turbopack on port 9002. `npm run build` produces the production build, and Genkit scripts are included for future AI flows.",
      },
    ],
    stack: [
      "Next.js 15",
      "React 19",
      "TypeScript",
      "Tailwind CSS",
      "Radix UI",
      "Web Crypto",
      "Genkit SDK",
    ],
    live: "https://hack-n-crack.vercel.app",
    repo: repo("Hack-n-Crack"),
    shots: [wide("hash-and-crack", "Hash & Crack home page", 1440, 900)],
  },
  {
    slug: "raf-sp-platform",
    title: "RAF-SP Platform",
    line: "Regional Agriculture Facilities — South Punjab.",
    context: "Volunteer work for MNSUAM.",
    body: [
      {
        heading: "What it does",
        text: "RAF-SP records equipment, land, buildings, laboratories, machinery and staffing across agriculture departments and research institutes in South Punjab. Each department keeps its own inventory, provincial administrators review the combined picture, and department heads can request to borrow transferable resources from one another. Public pages show department inventories, while signed-in staff use role-specific dashboards to manage assets and handle inter-department resource requests.",
      },
    ],
    stack: ["Next.js 16", "React 19", "TypeScript", "Prisma", "PostgreSQL"],
    shots: [],
    gallery: [
      readme("raf-sp-platform/01-landing", "RAF-SP landing page"),
      readme("raf-sp-platform/04-login", "RAF-SP login screen"),
      readme("raf-sp-platform/05-mri-dashboard", "MRI department asset dashboard"),
      readme("raf-sp-platform/06-requests", "Department resource requests"),
      readme("raf-sp-platform/07-super-admin", "Super admin command center"),
    ],
  },
  {
    slug: "hisaabscore",
    title: "HisaabScore",
    line: "AI-powered alternative credit scoring for the underbanked.",
    body: [
      {
        heading: "What it does",
        text: "HisaabScore is a Next.js application that helps people without traditional credit history build a financial profile from documents and transaction records. Informal workers, freelancers, small merchants and gig earners upload receipts, utility bills and wallet statements, then review income, expenses and an alternative credit score on a 0–1000 scale.",
      },
      {
        heading: "What is inside",
        text: "Email and password sign-up, login, password reset and email verification guard the app; settings cover profile, email, password, data reset and account deletion. Users upload JPG, PNG or PDF documents, let Gemini extract transactions, or add cash payments manually. Transaction history supports search plus type and category filters. Dashboard cards show income, expenses, savings, score and pending items, with charts for monthly cash flow, income versus expense, balance trend, category breakdown and expense distribution. A generated credit report includes score, grade and history and can be downloaded as PDF. An in-app finance chat answers questions from the signed-in user's transactions.",
      },
      {
        heading: "The score",
        text: "Five weighted factors make the 0–1000 score: bill payment history 30%, income consistency 25%, expense management 20%, financial growth 15%, and transaction diversity 10%. Bands are 800–1000 A, 700–799 B+, 600–699 B, 500–599 C, and below 500 D. It is an alternative model for financial inclusion and product experimentation, not a FICO score or a replacement for a regulated credit bureau score.",
      },
      {
        heading: "How it is built",
        text: "Next.js App Router pages under `(auth)` and `(app)`, with authenticated server routes for profile, document extraction, report generation, finance chat and PDF export. Firebase Authentication and per-user Firestore collections hold the data, with owner-only read rules and server-only score and report writes. Gemini and Genkit flows handle extraction, scoring, chat and reports. If no Gemini key is present, report generation falls back to the same weighted factor model used on the dashboard. The interface includes light and dark themes and a responsive layout.",
      },
      {
        heading: "Setup",
        text: "Requires Node 18+. A Firebase project with Authentication and Firestore works, or local Firebase emulators can run Auth and Firestore without a live project, including a local score path. The dev server listens on port 9003; `npm run build`, `npm run typecheck`, and Genkit scripts are included. The repo has implementation, auth and deployment notes under `documentation/` and `docs/`.",
      },
    ],
    stack: [
      "Next.js 15",
      "React 18",
      "TypeScript",
      "Tailwind CSS",
      "Firebase Auth",
      "Firestore",
      "Google Gemini",
      "Genkit",
      "Recharts",
      "jsPDF",
    ],
    live: "https://hisaabscore.vercel.app",
    repo: repo("HisaabScore"),
    shots: [
      readme("hisaabscore/01-landing", "HisaabScore landing page for alternative credit scoring"),
    ],
    gallery: [
      readme("hisaabscore/02-login", "HisaabScore login page"),
      readme("hisaabscore/03-signup", "HisaabScore sign-up page"),
      readme("hisaabscore/05-dashboard", "HisaabScore dashboard with alternative credit score and cash flow charts"),
      readme("hisaabscore/04-transactions", "HisaabScore transaction history and filters"),
      readme("hisaabscore/06-documents", "HisaabScore document upload screen"),
      readme("hisaabscore/07-reports", "HisaabScore generated alternative credit report"),
    ],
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

/** Described as volunteer work, with screenshots and no links to the live system. */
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
