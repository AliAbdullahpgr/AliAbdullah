import "server-only";

export interface Solved {
  all: number;
  easy: number;
  medium: number;
  hard: number;
}

/** Counted on 19 December 2026. Shown when LeetCode does not answer. */
const LAST_KNOWN: Solved = { all: 280, easy: 133, medium: 127, hard: 20 };

interface Reply {
  data?: {
    matchedUser?: {
      submitStatsGlobal?: {
        acSubmissionNum?: { difficulty: string; count: number }[];
      };
    };
  };
}

/** Problems solved on LeetCode, refreshed once a day. */
export async function getSolved(): Promise<Solved> {
  try {
    const response = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        referer: "https://leetcode.com",
      },
      body: JSON.stringify({
        query:
          "query($u:String!){matchedUser(username:$u){submitStatsGlobal{acSubmissionNum{difficulty count}}}}",
        variables: { u: "Ali_Abdul67" },
      }),
      next: { revalidate: 86_400 },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return LAST_KNOWN;
    const reply = (await response.json()) as Reply;
    const rows =
      reply.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum ?? [];
    const count = (name: string) =>
      rows.find((r) => r.difficulty === name)?.count ?? 0;
    const solved = {
      all: count("All"),
      easy: count("Easy"),
      medium: count("Medium"),
      hard: count("Hard"),
    };
    return solved.all >= LAST_KNOWN.all ? solved : LAST_KNOWN;
  } catch {
    return LAST_KNOWN;
  }
}
