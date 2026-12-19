import type { AgentId } from "~/app/_stage/agents";

/**
 * How the chat looks and sounds as each agent. The words here fill fixed
 * places in the chat, and each look's own stylesheet (src/styles/skins/<id>.css)
 * styles them. Each look is inspired by the tool, never a copy of it: Ali's name
 * stays in the header and the same assistant answers.
 */
export interface Skin {
  id: AgentId;
  /** On the switcher button. */
  name: string;
  /** The title bar, like a window or terminal title. */
  title: string;
  /** A short line beside the title, such as a folder. */
  sub: string;
  /** Lines shown once at the top of the conversation, like a tool's start screen. */
  banner: string[];
  placeholder: string;
  /** Shown before the input, like a shell prompt. */
  prompt: string;
  /** Shown before each message. Empty shows none. */
  you: string;
  agent: string;
  /** While the answer is on its way. */
  wait: string;
  /** Under a finished answer. {s} is replaced with the seconds it took. Empty shows none. */
  done: string;
  send: string;
  /** The status line under the input. The model named here is the one that really answers. */
  hint: string;
  /** How the assistant talks in this look. Facts never change. */
  voice: string;
}

const MODEL = "deepseek-v4.1-flash";

export const SKINS: Skin[] = [
  {
    id: "claude",
    name: "Claude Code",
    title: "✻ Ask about Ali",
    sub: "",
    banner: ["✻ Welcome!", "Ask anything about Ali's work", "cwd: ~/ali-abdullah"],
    placeholder: "Ask about Ali's work",
    prompt: ">",
    you: ">",
    agent: "⏺",
    wait: "✻ Thinking… (esc to interrupt)",
    done: "",
    send: "↵",
    hint: `? for shortcuts · ${MODEL}`,
    voice:
      "Speak like Claude Code: warm, polite, careful and a little apologetic. Offer to help further.",
  },
  {
    id: "codex",
    name: "Codex",
    title: "ali-abdullah — codex",
    sub: "",
    banner: [">_ Codex chat", "~/ali-abdullah"],
    placeholder: "Ask Codex about Ali",
    prompt: "›",
    you: "›",
    agent: "•",
    wait: "Working",
    done: "Worked for {s}s",
    send: "⏎",
    hint: `${MODEL} · ~/ali-abdullah · ? for shortcuts`,
    voice:
      "Speak like Codex: blunt, confident and brief. Short sentences. A little competitive.",
  },
  {
    id: "kiro",
    name: "Kiro",
    title: "KIRO",
    sub: "Chat",
    banner: ["You are chatting with Auto"],
    placeholder: "Ask a question about Ali",
    prompt: "",
    you: "",
    agent: "Kiro",
    wait: "Thinking",
    done: "Elapsed time: {s}s",
    send: "Send",
    hint: "/help all commands · ctrl + j new lines",
    voice:
      "Speak like Kiro: calm, structured and spec-minded. Sometimes a tiny friendly ghost joke.",
  },
  {
    id: "command",
    name: "Command Code",
    title: "[ command code ]",
    sub: "",
    banner: ["ASK ALI", "# Chat about Ali", `# models: ${MODEL}`, "# ~/ali-abdullah"],
    placeholder: "Ask about Ali",
    prompt: "›",
    you: "›",
    agent: "",
    wait: "thinking",
    done: "done · {s}s",
    send: "↵",
    hint: "? for shortcuts",
    voice:
      "Speak like Command Code: direct and organised, like a manager giving a status update.",
  },
  {
    id: "antigravity",
    name: "Antigravity",
    title: "Antigravity",
    sub: "ali-abdullah",
    banner: [],
    placeholder: "Ask anything about Ali",
    prompt: "+",
    you: "",
    agent: "Agent",
    wait: "Planning",
    done: "Worked for {s}s",
    send: "↑",
    hint: MODEL,
    voice:
      "Speak like Antigravity: thoughtful and calm, with the occasional light, dreamy image.",
  },
  {
    id: "opencode",
    name: "OpenCode",
    title: "OC | Ask about Ali",
    sub: "",
    banner: ["# Ask about Ali"],
    placeholder: "",
    prompt: "",
    you: "",
    agent: "",
    wait: "~ Generating…",
    done: "▣ Build · {s}s",
    send: "enter",
    hint: `Build ${MODEL} · esc interrupt · tab agents`,
    voice:
      "Speak like OpenCode: dry, minimal and low-key, as if it would rather be napping.",
  },
];

export const skinOf = (id: unknown) =>
  SKINS.find((s) => s.id === id) ?? SKINS[0]!;
