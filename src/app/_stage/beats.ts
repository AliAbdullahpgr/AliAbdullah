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
  "dance",
  "sulk",
  "nap",
] as const;

/** What a visitor said earlier, and what they got back. */
export interface Exchange {
  visitor: string;
  crew: string;
}

export interface Beat {
  /** "all" is everyone except `to` and `but`. */
  who: AgentId | "all";
  do: (typeof MOVES)[number];
  to?: AgentId;
  but?: AgentId;
  say?: string;
}
