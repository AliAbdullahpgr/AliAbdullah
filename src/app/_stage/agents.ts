export const AGENTS = {
  claude: "Claude Code",
  codex: "Codex",
  opencode: "OpenCode",
  command: "Command Code",
  kiro: "Kiro",
  antigravity: "Antigravity",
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
