export const AGENTS = {
  claude: { name: "Claude Code", logo: "/agents/claudecode-color.svg" },
  codex: { name: "Codex", logo: "/agents/codex.svg" },
  opencode: { name: "OpenCode", logo: "/agents/opencode.svg" },
  command: { name: "Command Code", logo: "/agents/commandcode.svg" },
  kiro: { name: "Kiro", logo: "/agents/kiro-color.svg" },
  antigravity: { name: "Antigravity", logo: "/agents/antigravity-color.svg" },
  plain: { name: "Just a bot", logo: "/agents/plain.svg" },
} as const;

export type AgentId = keyof typeof AGENTS;

export const CREW: readonly AgentId[] = [
  "codex",
  "kiro",
  "claude",
  "command",
  "antigravity",
  "opencode",
];
