import "server-only";

import { DatabaseSync, constants, type SQLInputValue } from "node:sqlite";
import {
  JOBS,
  PAPER,
  SMALLER,
  VOLUNTEER_NOTE,
  VOLUNTEER_SLUG,
  WORK,
  YEARS,
} from "~/lib/portfolio";
import { getAllSolved } from "~/server/codolio";
import { getPublicArticles, getPublicProjectBySlug } from "~/server/public-cms";

/**
 * Everything the chat may look up, and nothing else. The tables live in memory
 * and are filled from public facts, so accounts, sessions and logs are not in
 * this database at all. The model reads this text too, so the comments matter.
 */
export const SCHEMA = `CREATE TABLE projects (
  slug TEXT PRIMARY KEY,
  title TEXT,
  summary TEXT,
  context TEXT,      -- where it was built, e.g. 'My final-year project.' May be NULL
  details TEXT,      -- how it works, in full
  technologies TEXT, -- comma-separated; use project_technologies to filter
  size TEXT,         -- 'main' or 'small'
  live_url TEXT,     -- NULL when there is no public demo
  repo_url TEXT      -- NULL when the code is not public
);
CREATE TABLE project_technologies (
  project_slug TEXT, -- projects.slug
  technology TEXT    -- e.g. 'Next.js 16', 'Python'. Match with LIKE '%next.js%'
);
CREATE TABLE jobs (
  organisation TEXT,
  role TEXT,
  description TEXT,
  started TEXT,      -- 'YYYY-MM'
  ended TEXT,        -- 'YYYY-MM', NULL when it is the current job
  timing TEXT        -- which jobs came before it and which ran at the same time
);
CREATE TABLE competitions (
  year INTEGER,
  place INTEGER,     -- 1 is a win
  event TEXT
);
CREATE TABLE problems_solved (
  site TEXT,         -- 'LeetCode', 'GeeksforGeeks', 'CodeChef', 'Codeforces', 'HackerRank'
  total INTEGER,
  easy INTEGER,      -- NULL when the site gives no difficulty
  medium INTEGER,
  hard INTEGER
);
CREATE TABLE research_findings (
  paper TEXT,
  venue TEXT,
  measure TEXT,
  result TEXT        -- e.g. '22 of 24'
);
CREATE TABLE articles (
  slug TEXT PRIMARY KEY,
  title TEXT,
  summary TEXT,
  published TEXT,    -- 'YYYY · MM · DD'
  category TEXT,
  content TEXT       -- long; select it only when the summary is not enough
);`;

const TABLES = new Set(
  [...SCHEMA.matchAll(/CREATE TABLE (\w+)/g)].map((m) => m[1]),
);

/** Functions that cannot build huge values or reach outside the query. */
const FUNCTIONS = new Set(
  "count sum total avg min max abs round length lower upper trim ltrim rtrim substr substring instr like coalesce ifnull nullif iif strftime date".split(
    " ",
  ),
);

const MAX_SQL = 800;
const MAX_ROWS = 40;
const MAX_CHARS = 9_000;
/** Tables read in one query. Four small ones joined without a condition still finish quickly. */
const MAX_READS = 4;
const FRESH_MS = 600_000;

const plainText = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

/** Worked out here, because the model gets overlapping dates wrong. */
function timing(job: (typeof JOBS)[number]) {
  const others = JOBS.filter((other) => other !== job);
  const before = others.filter((o) => o.to && o.to <= job.from);
  const alongside = others.filter(
    (o) => (!o.to || o.to > job.from) && (!job.to || o.from < job.to),
  );
  const names = (jobs: typeof others) => jobs.map((o) => o.place).join(", ");
  return [
    job.to ? "Has ended." : "Current job.",
    before.length ? `Came after: ${names(before)}.` : "Came first.",
    alongside.length && `Overlapped with: ${names(alongside)}.`,
  ]
    .filter(Boolean)
    .join(" ");
}

/** Every job in one line each, for the prompt: it comes up in most conversations. */
export const JOB_LINES = JOBS.map(
  (j) => `- ${j.role} at ${j.place}, ${j.when}. ${j.line} ${timing(j)}`,
).join("\n");

async function build() {
  const [volunteer, solved, articles] = await Promise.all([
    getPublicProjectBySlug(VOLUNTEER_SLUG),
    getAllSolved(),
    getPublicArticles(),
  ]);
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA);
  const fill = (table: string, rows: SQLInputValue[][]) => {
    if (!rows[0]) return;
    const insert = db.prepare(
      `INSERT INTO ${table} VALUES (${rows[0].map(() => "?").join(", ")})`,
    );
    for (const row of rows) insert.run(...row);
  };

  fill("projects", [
    ...WORK.map((w) => [
      w.slug,
      w.title,
      w.line,
      w.context ?? null,
      w.body.map((b) => `${b.heading}: ${b.text}`).join("\n"),
      w.stack.join(", "),
      "main",
      w.live ?? null,
      w.repo ?? null,
    ]),
    ...(volunteer
      ? [
          [
            volunteer.slug,
            volunteer.title,
            volunteer.lede,
            VOLUNTEER_NOTE,
            plainText(
              [
                volunteer.desc,
                ...volunteer.sections.map((s) => `${s.heading}: ${s.content}`),
              ].join("\n"),
            ),
            (volunteer.stack as unknown as string[]).join(", "),
            "main",
            null,
            null,
          ],
        ]
      : []),
    ...SMALLER.map((p) => [
      p.repo.toLowerCase(),
      p.name,
      p.what,
      null,
      p.what,
      null,
      "small",
      null,
      p.href,
    ]),
  ]);
  fill(
    "project_technologies",
    WORK.flatMap((w) => w.stack.map((t) => [w.slug, t])),
  );
  fill(
    "jobs",
    JOBS.map((j) => [j.place, j.role, j.line, j.from, j.to, timing(j)]),
  );
  fill(
    "competitions",
    YEARS.flatMap((y) =>
      y.places.map(([place, event]) => [
        Number(y.year),
        Number.parseInt(place, 10),
        event,
      ]),
    ),
  );
  fill(
    "problems_solved",
    solved.sites.map((s) => {
      const graded = s.easy + s.medium + s.hard > 0;
      return [
        s.name,
        s.all,
        graded ? s.easy : null,
        graded ? s.medium : null,
        graded ? s.hard : null,
      ];
    }),
  );
  fill(
    "research_findings",
    PAPER.findings.map(([measure, result]) => [
      PAPER.title,
      PAPER.venue,
      measure,
      result,
    ]),
  );
  fill(
    "articles",
    articles.map((a) => [
      a.slug,
      a.title,
      a.lede,
      a.date,
      a.category,
      plainText(a.content),
    ]),
  );

  // From here on SQLite itself refuses anything but reading these tables:
  // no writes, no files, no settings, no system tables, no endless recursion.
  db.setAuthorizer((action, first, second) => {
    const allowed =
      action === constants.SQLITE_SELECT ||
      (action === constants.SQLITE_READ && TABLES.has(first ?? "")) ||
      (action === constants.SQLITE_FUNCTION &&
        FUNCTIONS.has((second ?? "").toLowerCase()));
    return allowed ? constants.SQLITE_OK : constants.SQLITE_DENY;
  });
  return db;
}

let current: { db: Promise<DatabaseSync>; at: number } | undefined;

function factsDb() {
  if (!current || Date.now() - current.at > FRESH_MS) {
    const db = build();
    current = { db, at: Date.now() };
    // A failed build must not be kept for the next visitor.
    db.catch(() => (current = undefined));
  }
  return current.db;
}

type Row = Record<string, unknown>;

export type FactsResult = { rows: Row[]; cut: boolean } | { error: string };

/** Runs one query written by the model. Mistakes come back as text it can learn from. */
export async function queryFacts(sql: string): Promise<FactsResult> {
  const query = sql.trim().replace(/;\s*$/, "");
  if (query.length > MAX_SQL) return { error: "The query is too long." };
  if (query.includes(";")) return { error: "Send one statement only." };
  if (!/^(select|with)\b/i.test(query))
    return { error: "Only SELECT queries are allowed." };

  const db = await factsDb();
  try {
    const reads = db
      .prepare(`EXPLAIN QUERY PLAN ${query}`)
      .all()
      .filter((step) => /^(SCAN|SEARCH)/.test(String(step.detail)));
    if (reads.length > MAX_READS)
      return { error: `Read at most ${MAX_READS} tables in one query.` };

    const rows: Row[] = [];
    let size = 0;
    for (const row of db.prepare(query).iterate() as Iterable<Row>) {
      const room = MAX_CHARS - size;
      const length = JSON.stringify(row).length;
      if (rows.length === MAX_ROWS || (length > room && rows.length > 0))
        return { rows, cut: true };
      if (length > room) {
        // One very long row, such as a whole article: keep its beginning.
        const short = Object.entries(row).map(([key, value]) => [
          key,
          typeof value === "string" ? value.slice(0, room / 2) : value,
        ]);
        return { rows: [Object.fromEntries(short) as Row], cut: true };
      }
      rows.push({ ...row });
      size += length;
    }
    return { rows, cut: false };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Query failed." };
  }
}
