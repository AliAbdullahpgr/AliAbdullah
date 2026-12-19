import type { AgentId } from "./agents";

/** What the agents can be asked to do, by themselves or by the model. */
export const MOVES = [
  "talk",
  "approach",
  "fight",
  "chase",
  "hug",
  "steal",
  "vanish",
  "float",
  "jump",
  "sulk",
  "nap",
] as const;

export interface Beat {
  who: AgentId;
  do: (typeof MOVES)[number];
  to?: AgentId;
  say?: string;
}
