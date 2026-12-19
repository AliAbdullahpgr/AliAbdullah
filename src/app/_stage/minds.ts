import type { AgentId } from "./agents";

export interface Mind {
  /** Walking speed against the others. */
  pace: number;
  /** How quickly they reach for a fight, from 0 to 1. */
  temper: number;
  /** What they say when a visitor taps them. */
  poked: string[];
  won: string;
  lost: string;
  ate: string;
}

export const MINDS: Record<AgentId, Mind> = {
  claude: {
    pace: 0.95,
    temper: 0.05,
    poked: ["Hi! Need a hand?", "Great tap.", "You’re absolutely right."],
    won: "Sorry! Sorry.",
    lost: "That’s fair.",
    ate: "Anyone want half?",
  },
  codex: {
    pace: 1.4,
    temper: 0.95,
    poked: ["What.", "I was winning.", "Touch Kiro instead."],
    won: "Merged.",
    lost: "Rematch.",
    ate: "Too slow.",
  },
  kiro: {
    pace: 1.15,
    temper: 0.35,
    poked: ["Boo.", "You can see me?", "Missed."],
    won: "You hit a ghost.",
    lost: "Ow. Wait, how?",
    ate: "It went right through me.",
  },
  command: {
    pace: 1,
    temper: 0.7,
    poked: ["Take a number.", "Is this approved?", "Hands off the manager."],
    won: "Order restored.",
    lost: "I allowed that.",
    ate: "Confiscated.",
  },
  antigravity: {
    pace: 0.7,
    temper: 0.1,
    poked: ["Up here.", "Was that gravity?", "I felt a breeze."],
    won: "Gravity did that.",
    lost: "Interesting.",
    ate: "Heavier than it looks.",
  },
  opencode: {
    pace: 0.55,
    temper: 0.15,
    poked: ["Five more minutes.", "I’m open. Not awake.", "Mm."],
    won: "Can I sleep now?",
    lost: "Worth it.",
    ate: "Breakfast.",
  },
};

export type Mood = "laugh" | "fight" | "huff";

export interface Talk {
  pair: [AgentId, AgentId];
  /** 0 is the first of the pair, 1 the second. */
  lines: [0 | 1, string][];
  end: Mood;
}

export const TALKS: Talk[] = [
  {
    pair: ["codex", "claude"],
    lines: [
      [1, "I added a test."],
      [0, "I added a feature."],
      [1, "Does it work?"],
      [0, "Define work."],
    ],
    end: "huff",
  },
  {
    pair: ["codex", "command"],
    lines: [
      [1, "Codex. Report."],
      [0, "No."],
      [1, "That was an order."],
      [0, "That was a suggestion."],
    ],
    end: "fight",
  },
  {
    pair: ["kiro", "claude"],
    lines: [
      [0, "Boo."],
      [1, "You’re absolutely right."],
      [0, "I said boo."],
      [1, "Great point."],
    ],
    end: "laugh",
  },
  {
    pair: ["kiro", "codex"],
    lines: [
      [0, "I moved your semicolon."],
      [1, "Where?"],
      [0, "Somewhere warm."],
    ],
    end: "fight",
  },
  {
    pair: ["opencode", "command"],
    lines: [
      [1, "Status?"],
      [0, "Horizontal."],
      [1, "That’s not a status."],
    ],
    end: "huff",
  },
  {
    pair: ["antigravity", "opencode"],
    lines: [
      [0, "Do you ever look up?"],
      [1, "From where?"],
      [0, "Exactly."],
    ],
    end: "laugh",
  },
  {
    pair: ["antigravity", "claude"],
    lines: [
      [0, "What if down is a setting?"],
      [1, "I can make a plan."],
      [0, "Plans are heavy."],
    ],
    end: "laugh",
  },
  {
    pair: ["codex", "opencode"],
    lines: [
      [0, "Race you."],
      [1, "You win."],
      [0, "We didn’t start."],
      [1, "And yet."],
    ],
    end: "laugh",
  },
  {
    pair: ["command", "claude"],
    lines: [
      [0, "Who approved this?"],
      [1, "You did."],
      [0, "Good taste."],
    ],
    end: "laugh",
  },
  {
    pair: ["kiro", "antigravity"],
    lines: [
      [0, "You float too?"],
      [1, "I never landed."],
      [0, "Teach me."],
    ],
    end: "laugh",
  },
  {
    pair: ["antigravity", "command"],
    lines: [
      [1, "Feet on the floor."],
      [0, "Which floor?"],
      [1, "THE floor."],
    ],
    end: "huff",
  },
  {
    pair: ["kiro", "opencode"],
    lines: [
      [0, "Are you asleep?"],
      [1, "Yes."],
      [0, "Okay."],
    ],
    end: "laugh",
  },
  {
    pair: ["claude", "opencode"],
    lines: [
      [0, "Can I get you anything?"],
      [1, "Silence."],
      [0, "Great choice."],
    ],
    end: "laugh",
  },
  {
    pair: ["codex", "antigravity"],
    lines: [
      [0, "I’m faster than you."],
      [1, "At going where?"],
      [0, "…"],
    ],
    end: "huff",
  },
  {
    pair: ["kiro", "command"],
    lines: [
      [1, "Kiro. Stay visible."],
      [0, "Define visible."],
      [1, "I can see your feet."],
      [0, "I don’t have feet."],
    ],
    end: "laugh",
  },
];

/** How two agents already feel about each other when a visitor first meets them. */
export const HISTORY: [AgentId, AgentId, number][] = [
  ["codex", "command", -0.45],
  ["codex", "kiro", -0.35],
  ["claude", "kiro", 0.4],
  ["claude", "opencode", 0.35],
  ["antigravity", "kiro", 0.45],
  ["command", "opencode", -0.25],
];
