"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "~/trpc/react";

type Tool = "message" | "meeting";

interface Message {
  role: "user" | "agent";
  text: string;
  tool?: Tool;
  failed?: boolean;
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

export function ChatInterface({ email }: { email?: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const thread = useRef<HTMLDivElement>(null);
  const suggestions = api.chat.getSuggestions.useQuery();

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
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map(({ role, text }) => ({ role, text })),
          userMessage: question,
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
      const reply: Message[] = answer ? [{ role: "agent", text: answer }] : [];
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
    <div className="chat">
      <div
        className="chat-thread"
        ref={thread}
        tabIndex={0}
        role="log"
        aria-label="Conversation"
      >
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
              {m.text}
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
        <textarea
          aria-label="Your question"
          placeholder="Ask something"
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
          Send
        </button>
      </form>
    </div>
  );
}
