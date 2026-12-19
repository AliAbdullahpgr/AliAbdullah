import type { AgentId } from "~/app/_stage/agents";

/**
 * How the chat looks and sounds as each agent. The words here fill fixed
 * places in the chat, and each look's own stylesheet (src/styles/skins/<id>.css)
 * styles them. Each look is inspired by the tool, never a copy of it: Ali's name
 * stays in the header and the same assistant answers.
 */
export interface Skin {
  id: "ali" | AgentId;
  /** On the switcher button. */
  name: string;
  /** The title bar, like a window or terminal title. Empty hides the bar. */
  title: string;
  /** A short line under the title, such as a model or a folder. */
  sub: string;
  placeholder: string;
  /** Shown before the input, like a shell prompt. */
  prompt: string;
  /** Shown before each message. Empty shows none. */
  you: string;
  agent: string;
  /** While the answer is on its way. */
  wait: string;
  send: string;
  /** How the assistant talks in this look. Facts never change. */
  voice: string;
}

export const SKINS: Skin[] = [
  {
    id: "ali",
    name: "Ali",
    title: "",
    sub: "",
    placeholder: "Ask something",
    prompt: "",
    you: "",
    agent: "",
    wait: "",
    send: "Send",
    voice: "",
  },
  {
    id: "claude",
    name: "Claude Code",
    title: "Ask about Ali",
    sub: "~/ali-abdullah",
    placeholder: "Ask about Ali's work",
    prompt: ">",
    you: ">",
    agent: "⏺",
    wait: "Thinking…",
    send: "Send",
    voice:
      "Speak like Claude Code: warm, polite, careful and a little apologetic. Offer to help further.",
  },
  {
    id: "codex",
    name: "Codex",
    title: "codex",
    sub: "~/ali-abdullah",
    placeholder: "Ask about Ali",
    prompt: "›",
    you: "›",
    agent: "•",
    wait: "Working",
    send: "Run",
    voice:
      "Speak like Codex: blunt, confident and brief. Short sentences. A little competitive.",
  },
  {
    id: "kiro",
    name: "Kiro",
    title: "Kiro",
    sub: "Chat about Ali",
    placeholder: "Ask Kiro about Ali",
    prompt: "",
    you: "",
    agent: "Kiro",
    wait: "Thinking",
    send: "Send",
    voice:
      "Speak like Kiro: calm, structured and spec-minded. Sometimes a tiny friendly ghost joke.",
  },
  {
    id: "command",
    name: "Command Code",
    title: "command code",
    sub: "ali-abdullah",
    placeholder: "Type a question",
    prompt: "❯",
    you: "❯",
    agent: "⌘",
    wait: "running",
    send: "Enter",
    voice:
      "Speak like Command Code: direct and organised, like a manager giving a status update.",
  },
  {
    id: "antigravity",
    name: "Antigravity",
    title: "Antigravity",
    sub: "Agent · Ali Abdullah",
    placeholder: "Ask the agent about Ali",
    prompt: "",
    you: "",
    agent: "Agent",
    wait: "Planning",
    send: "Send",
    voice:
      "Speak like Antigravity: thoughtful and calm, with the occasional light, dreamy image.",
  },
  {
    id: "opencode",
    name: "OpenCode",
    title: "opencode",
    sub: "build · ali-abdullah",
    placeholder: "Ask anything",
    prompt: ">",
    you: "",
    agent: "",
    wait: "Generating",
    send: "Enter",
    voice:
      "Speak like OpenCode: dry, minimal and low-key, as if it would rather be napping.",
  },
];

export const skinOf = (id: unknown) =>
  SKINS.find((s) => s.id === id) ?? SKINS[0]!;
