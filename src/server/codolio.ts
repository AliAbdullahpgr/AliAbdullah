import "server-only";

const SITES = {
  leetcode: "LeetCode",
  geeksforgeeks: "GeeksforGeeks",
  codechef: "CodeChef",
  codeforces: "Codeforces",
  hackerrank: "HackerRank",
} as const;

type SiteId = keyof typeof SITES;

interface Counts {
  all: number;
  easy: number;
  medium: number;
  hard: number;
}

export interface Solved extends Counts {
  /** Solved on sites that do not grade their problems. */
  unrated: number;
  sites: ({ id: SiteId; name: string; count: number } & Counts)[];
}

const plain = (all: number): Counts => ({ all, easy: 0, medium: 0, hard: 0 });

/** Counted on 20 December 2026. Used for any site Codolio does not answer for. */
const LAST_KNOWN: Record<SiteId, Counts> = {
  leetcode: { all: 280, easy: 133, medium: 127, hard: 20 },
  geeksforgeeks: { all: 69, easy: 49, medium: 18, hard: 2 },
  codechef: plain(17),
  codeforces: plain(12),
  hackerrank: plain(6),
};

type Stats = Partial<
  Record<
    `${"total" | "school" | "basic" | "easy" | "medium" | "hard"}QuestionCounts`,
    number | null
  >
>;

interface Reply {
  data?: {
    platformProfiles?: {
      platformProfiles?: {
        platform?: string;
        totalQuestionStats?: Stats | null;
      }[];
    };
  };
}

async function fetchCounts() {
  const counts = new Map<string, Counts>();
  try {
    const response = await fetch(
      "https://api.codolio.com/profile?userKey=AliAbdullah",
      { next: { revalidate: 86_400 }, signal: AbortSignal.timeout(4000) },
    );
    if (!response.ok) return counts;
    const reply = (await response.json()) as Reply;
    for (const p of reply.data?.platformProfiles?.platformProfiles ?? []) {
      const q = p.totalQuestionStats;
      if (!p.platform || !q?.totalQuestionCounts) continue;
      counts.set(p.platform, {
        all: q.totalQuestionCounts,
        // GeeksforGeeks grades below easy too; those count as easy here.
        easy:
          (q.easyQuestionCounts ?? 0) +
          (q.basicQuestionCounts ?? 0) +
          (q.schoolQuestionCounts ?? 0),
        medium: q.mediumQuestionCounts ?? 0,
        hard: q.hardQuestionCounts ?? 0,
      });
    }
  } catch {
    // The last known counts stand in.
  }
  return counts;
}

/** Problems solved on every practice site, refreshed once a day through Codolio. */
export async function getAllSolved(): Promise<Solved> {
  const fetched = await fetchCounts();
  const rows = (Object.keys(SITES) as SiteId[]).map((id) => ({
    id,
    ...(fetched.get(id) ?? LAST_KNOWN[id]),
  }));
  const sum = (key: keyof Counts) => rows.reduce((n, r) => n + r[key], 0);
  const [all, easy, medium, hard] = [
    sum("all"),
    sum("easy"),
    sum("medium"),
    sum("hard"),
  ];
  return {
    all,
    easy,
    medium,
    hard,
    unrated: Math.max(0, all - easy - medium - hard),
    sites: rows.map((r) => ({ ...r, name: SITES[r.id], count: r.all })),
  };
}
