"use client";

import { useEffect, useRef, useState } from "react";
import { Sprite } from "~/app/_stage/sprite";
import { api } from "~/trpc/react";
import { SKINS, skinOf, type Skin } from "./skins";

const SAVED = "chat-skin";

type Tool = "message" | "meeting";

interface Message {
  role: "user" | "agent";
  text: string;
  tool?: Tool;
  failed?: boolean;
  /** Seconds the answer took. */
  took?: number;
}

interface StreamEvent {
  type: string;
  chunk?: string;
  name?: Tool;
}

function Letter({ tool, email }: { tool: Tool; email: string }) {
  const meeting = tool === "meeting";
  const [value, setValue] = useState("");
  return (
    <form
      className="letter"
      onSubmit={(e) => {
        e.preventDefault();
        const body = value.trim();
        if (!body) return;
        const subject = meeting ? "Let's have a call" : "Hello from your site";
        window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      }}
    >
      <label>
        {meeting
          ? "What's the call about, and when suits you?"
          : "Your message"}
        <textarea
          rows={4}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </label>
      <button type="submit" disabled={!value.trim()}>
        Open in your email app
      </button>
    </form>
  );
}

/** Sets the first word apart, so a look can colour it like the tool's own status line. */
function Lead({ text }: { text: string }) {
  const [first = "", ...rest] = text.split(" ");
  return (
    <>
      <b>{first}</b>
      {rest.length > 0 && ` ${rest.join(" ")}`}
    </>
  );
}

function Who({ text }: { text: string }) {
  return text ? (
    <span className="said-who" aria-hidden="true">
      {text}
    </span>
  ) : null;
}

/** Picks the look of the chat. Each agent's button shows its own mark. */
function Switcher({ skin, pick }: { skin: Skin; pick: (s: Skin) => void }) {
  return (
    <div className="chat-skins" role="radiogroup" aria-label="Chat look">
      {SKINS.map((s) => (
        <button
          type="button"
          role="radio"
          key={s.id}
          aria-checked={skin.id === s.id}
          title={s.name}
          onClick={() => pick(s)}
        >
          <Sprite id={s.id} />
          <span>{s.name}</span>
        </button>
      ))}
    </div>
  );
}

export function ChatInterface({
  email,
  onSkin,
}: {
  email?: string;
  /** Tells the page which agent is showing, so it can show the same one. */
  onSkin?: (skin: Skin) => void;
}) {
  const [skin, setSkin] = useState<Skin>(SKINS[0]!);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const thread = useRef<HTMLDivElement>(null);
  const suggestions = api.chat.getSuggestions.useQuery();

  // A link like /chat?as=codex wins; otherwise the last look this visitor chose.
  useEffect(() => {
    const asked = new URLSearchParams(location.search).get("as");
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(SAVED);
    } catch {
      // Storage can be blocked; the default look is fine then.
    }
    const first = skinOf(asked ?? saved);
    setSkin(first);
    onSkin?.(first);
    // Only the first visit to the page decides the starting look.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function pick(next: Skin) {
    setSkin(next);
    onSkin?.(next);
    try {
      localStorage.setItem(SAVED, next.id);
    } catch {
      // Nothing to keep it in; it lasts until the page closes.
    }
  }

  useEffect(() => {
    const el = thread.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, thinking]);

  async function ask(question: string, tool?: Tool) {
    if (tool && email) {
      setMessages([
        ...messages,
        { role: "user", text: question },
        { role: "agent", text: "", tool },
      ]);
      return;
    }
    await run(
      question,
      messages.filter((m) => !m.failed && !m.tool),
    );
  }

  async function run(question: string, history: Message[]) {
    const base: Message[] = [...history, { role: "user", text: question }];
    setMessages(base);
    setThinking(true);
    const start = Date.now();
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map(({ role, text }) => ({ role, text })),
          userMessage: question,
          voice: skin.id,
        }),
      });
      if (!res.ok || !res.body) throw new Error("Chat request failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let answer = "";
      let tool: Tool | undefined;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const event = JSON.parse(line.slice(6)) as StreamEvent;
          if (event.type === "error") throw new Error("Chat stream failed");
          if (event.type === "tool") tool = event.name;
          if (event.type === "text") {
            answer += event.chunk ?? "";
            setThinking(false);
            setMessages([...base, { role: "agent", text: answer }]);
          }
        }
      }
      const took = Math.max(1, Math.round((Date.now() - start) / 1000));
      const reply: Message[] = answer
        ? [{ role: "agent", text: answer, took }]
        : [];
      if (tool && email) reply.push({ role: "agent", text: "", tool });
      if (!reply.length) throw new Error("Empty answer");
      setMessages([...base, ...reply]);
    } catch {
      setMessages([
        ...base,
        { role: "agent", text: "That didn't work.", failed: true },
      ]);
    } finally {
      setThinking(false);
    }
  }

  function retry() {
    const rest = messages.filter((m) => !m.failed && !m.tool);
    const last = rest.pop();
    if (last?.role === "user") void run(last.text, rest);
  }

  function submit() {
    const question = input.trim();
    if (!question || thinking) return;
    setInput("");
    void ask(question);
  }

  return (
    <div className="chat" data-skin={skin.id}>
      <Switcher skin={skin} pick={pick} />
      <div className="chat-head">
          <span className="chat-lights" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="chat-mark" aria-hidden="true">
            <Sprite id={skin.id} />
          </span>
          <b>{skin.title}</b>
          <small>{skin.sub}</small>
        </div>
      <div
        className="chat-thread"
        ref={thread}
        tabIndex={0}
        role="log"
        aria-label="Conversation"
      >
        {skin.banner.length > 0 && (
          <div className="chat-banner" aria-hidden="true">
            <span className="chat-mark">
              <Sprite id={skin.id} />
            </span>
            <p>
              {skin.banner.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
          </div>
        )}
        {messages.length === 0 && (
          <ul className="chat-start">
            {suggestions.data?.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() =>
                    void ask(s.question, (s.tool as Tool) ?? undefined)
                  }
                >
                  {s.question}
                </button>
              </li>
            ))}
          </ul>
        )}
        {messages.map((m, i) =>
          m.tool && email ? (
            <Letter key={i} tool={m.tool} email={email} />
          ) : (
            <div className={`said said-${m.role}`} key={i}>
              <span className="sr-only">
                {m.role === "user" ? "You: " : "AI: "}
              </span>
              <Who text={m.role === "user" ? skin.you : skin.agent} />
              <span className="said-text">{m.text}</span>
              {m.took && skin.done && (
                <span className="said-done" aria-hidden="true">
                  <Lead text={skin.done.replace("{s}", String(m.took))} />
                </span>
              )}
              {m.failed && (
                <button type="button" onClick={retry} disabled={thinking}>
                  Try again
                </button>
              )}
            </div>
          ),
        )}
        {thinking && (
          <div className="said said-agent said-wait">
            <span className="sr-only">Thinking</span>
            <Who text={skin.agent} />
            {skin.wait && (
              <span className="said-text" aria-hidden="true">
                {skin.wait}
              </span>
            )}
            <i />
            <i />
            <i />
          </div>
        )}
      </div>
      <form
        className="chat-box"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {skin.prompt && (
          <span className="chat-prompt" aria-hidden="true">
            {skin.prompt}
          </span>
        )}
        <textarea
          aria-label="Your question"
          placeholder={skin.placeholder}
          rows={1}
          maxLength={600}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
        />
        <button type="submit" disabled={thinking || !input.trim()}>
          {skin.send}
        </button>
      </form>
      <p className="chat-foot" aria-hidden="true">
        <Lead text={skin.hint} />
      </p>
    </div>
  );
}
