"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { Sprite } from "~/app/_stage/sprite";
import {
  textOf,
  type ChatMessage,
  type Form,
  type ProjectCard,
} from "~/lib/chat-message";
import { api } from "~/trpc/react";
import { SKINS, skinOf, type Skin } from "./skins";

const SAVED = "chat-skin";
const THREAD = "chat-thread";
/** Messages kept in the visitor's browser. */
const KEPT = 30;

const transport = new DefaultChatTransport<ChatMessage>({
  api: "/api/chat",
  // Only the words go to the server, not the cards and forms around them.
  prepareSendMessagesRequest: ({ messages, body }) => ({
    body: {
      ...body,
      messages: messages
        .slice(-KEPT)
        .map((m) => ({ role: m.role, text: textOf(m) })),
    },
  }),
});

/** The last conversation in this browser, or nothing if there is none or it cannot be read. */
function savedThread(): ChatMessage[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(THREAD) ?? "[]");
    if (!Array.isArray(saved)) return [];
    return (saved as Partial<ChatMessage>[]).filter(
      (m): m is ChatMessage =>
        typeof m?.id === "string" &&
        (m.role === "user" || m.role === "assistant") &&
        Array.isArray(m.parts),
    );
  } catch {
    return [];
  }
}

function keep(messages: ChatMessage[]) {
  try {
    if (messages.length)
      localStorage.setItem(THREAD, JSON.stringify(messages.slice(-KEPT)));
    else localStorage.removeItem(THREAD);
  } catch {
    // Storage can be blocked or full; the chat then lasts until the page closes.
  }
}

function Letter({ form, email }: { form: Form; email: string }) {
  const meeting = form === "meeting";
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

function Cards({ projects }: { projects: ProjectCard[] }) {
  return (
    <ul className="chat-cards">
      {projects.map(({ slug, title, line, image }) => (
        <li key={slug}>
          <Link href={`/projects/${slug}`}>
            {image && (
              <Image src={image.src} alt={image.alt} width={320} height={180} />
            )}
            <b>{title}</b>
            <span>{line}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Picks the look of the chat. Each agent's button shows its own mark. */
function Switcher({
  skin,
  pick,
  clear,
}: {
  skin: Skin;
  pick: (s: Skin) => void;
  /** Missing while there is nothing to clear. */
  clear?: () => void;
}) {
  return (
    <div className="chat-skins">
      <div role="radiogroup" aria-label="Chat look">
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
      {clear && (
        <button type="button" className="chat-new" onClick={clear}>
          New chat
        </button>
      )}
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
  const { messages, setMessages, sendMessage, regenerate, status, stop } =
    useChat<ChatMessage>({ transport });
  const [input, setInput] = useState("");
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
    setMessages(savedThread());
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

  const busy = status === "submitted" || status === "streaming";
  const latest = messages.at(-1);
  const waiting =
    busy && !(latest?.role === "assistant" && textOf(latest).length > 0);

  useEffect(() => {
    const el = thread.current;
    if (!el) return;
    // Follow the answer down, but never push the question it belongs to out of view.
    const asked = [...el.querySelectorAll(".said-user")].at(-1);
    const top = asked
      ? asked.getBoundingClientRect().top - el.getBoundingClientRect().top
      : Infinity;
    el.scrollTop = Math.min(el.scrollHeight, el.scrollTop + top - 12);
  }, [messages, waiting]);

  useEffect(() => {
    if (status === "ready" && messages.length) keep(messages);
  }, [messages, status]);

  const voice = { body: { voice: skin.id } };

  function ask(question: string, form?: Form) {
    if (busy) return;
    if (form && email) {
      const id = crypto.randomUUID();
      setMessages([
        ...messages,
        { id, role: "user", parts: [{ type: "text", text: question }] },
        {
          id: `${id}-form`,
          role: "assistant",
          parts: [{ type: "data-form", data: form }],
        },
      ]);
      return;
    }
    void sendMessage({ text: question }, voice);
  }

  function clear() {
    void stop();
    setMessages([]);
    keep([]);
  }

  function submit() {
    const question = input.trim();
    if (!question || busy) return;
    setInput("");
    ask(question);
  }

  return (
    <div className="chat" data-skin={skin.id}>
      <Switcher
        skin={skin}
        pick={pick}
        clear={messages.length ? clear : undefined}
      />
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
                    ask(s.question, (s.tool as Form) ?? undefined)
                  }
                >
                  {s.question}
                </button>
              </li>
            ))}
          </ul>
        )}
        {messages.map((m) => {
          const user = m.role === "user";
          const text = textOf(m).trim();
          const took = m.metadata?.took;
          return (
            <Fragment key={m.id}>
              {text && (
                <div className={`said said-${user ? "user" : "agent"}`}>
                  <span className="sr-only">{user ? "You: " : "AI: "}</span>
                  <Who text={user ? skin.you : skin.agent} />
                  <span className="said-text">{text}</span>
                  {took && skin.done && (
                    <span className="said-done" aria-hidden="true">
                      <Lead text={skin.done.replace("{s}", String(took))} />
                    </span>
                  )}
                </div>
              )}
              {m.parts.map((part, i) => {
                if (part.type === "data-projects")
                  return <Cards key={i} projects={part.data} />;
                if (part.type === "data-form" && email)
                  return <Letter key={i} form={part.data} email={email} />;
                if (part.type === "data-next" && m === latest && !busy)
                  return (
                    <ul className="chat-start chat-next" key={i}>
                      {part.data.map((question) => (
                        <li key={question}>
                          <button type="button" onClick={() => ask(question)}>
                            {question}
                          </button>
                        </li>
                      ))}
                    </ul>
                  );
                return null;
              })}
            </Fragment>
          );
        })}
        {status === "error" && (
          <div className="said said-agent">
            <Who text={skin.agent} />
            <span className="said-text">That didn&apos;t work.</span>
            <button type="button" onClick={() => void regenerate(voice)}>
              Try again
            </button>
          </div>
        )}
        {waiting && (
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
        <button type="submit" disabled={busy || !input.trim()}>
          {skin.send}
        </button>
      </form>
      <p className="chat-foot" aria-hidden="true">
        <Lead text={skin.hint} />
      </p>
    </div>
  );
}
