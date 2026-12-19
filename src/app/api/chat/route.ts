import { db } from "~/server/db";
import { getChatResponse, setChatResponse } from "~/server/chat-cache";
import { buildSystemPrompt } from "~/server/chat-prompt";
import {
  streamChat,
  type ModelMessage,
  type ModelTool,
} from "~/server/commandcode";
import { rateLimitters, redis } from "~/server/ratelimit";

export const runtime = "nodejs";
export const maxDuration = 100;

const MAX_QUESTION = 600;
const MAX_REPLY = 2000;
const MAX_TURNS = 12;
/** Caps what one day can cost the API plan, across all visitors. */
const ANSWERS_PER_DAY = 300;

const tools: ModelTool[] = [
  {
    name: "send_message",
    description:
      "Open a form where the visitor writes an email to Ali. Use it when they want to contact Ali or leave a message.",
  },
  {
    name: "schedule_meeting",
    description:
      "Open a form where the visitor asks Ali for a call. Use it when they want a call or a meeting.",
  },
];

/** Tool names as the chat page knows them. */
const FORMS: Record<string, "message" | "meeting"> = {
  send_message: "message",
  schedule_meeting: "meeting",
};

interface ChatBody {
  messages?: { role?: string; text?: string }[];
  userMessage?: string;
}

const problem = (error: string, status: number) =>
  Response.json({ error }, { status });

async function overDailyCap() {
  if (!redis) return false;
  try {
    const key = `chat-answers:${new Date().toISOString().slice(0, 10)}`;
    const used = await redis.incr(key);
    if (used === 1) await redis.expire(key, 172_800);
    return used > ANSWERS_PER_DAY;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!process.env.COMMANDCODE_API_KEY)
    return problem("Chat is not set up", 500);

  let body: ChatBody;
  try {
    body = (await req.json()) as ChatBody;
  } catch {
    return problem("Invalid request body", 400);
  }

  const question = String(body.userMessage ?? "").trim();
  if (!question) return problem("Empty message", 400);
  if (question.length > MAX_QUESTION) return problem("Message too long", 413);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const { success } = await rateLimitters.strict.limit(
    `chat:${ip ?? "unknown"}`,
  );
  if (!success) return problem("Too many messages", 429);

  const history: ModelMessage[] = (
    Array.isArray(body.messages) ? body.messages : []
  )
    .slice(-MAX_TURNS)
    .filter((m) => m?.text)
    .map((m) => ({
      role: m.role === "user" ? "user" : "assistant",
      content: String(m.text).slice(0, MAX_REPLY),
    }));
  // A follow-up depends on what came before, so only first questions are cached.
  const cacheable = history.length === 0;
  const cached = cacheable ? await getChatResponse(question) : null;

  if (!cached && (await overDailyCap()))
    return problem("The chat has had a busy day", 429);

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: Record<string, unknown>) =>
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      try {
        if (cached) {
          send({ type: "text", chunk: cached });
        } else {
          const [config, contact] = await Promise.all([
            db.chatConfig.findFirst(),
            db.siteConfig.findUnique({ where: { key: "contact.email" } }),
          ]);
          const system = await buildSystemPrompt(
            config?.systemPrompt ?? "",
            contact?.value,
          );
          let answer = "";
          let form: string | undefined;
          for await (const event of streamChat(
            [
              { role: "system", content: system },
              ...history,
              { role: "user", content: question },
            ],
            tools,
          )) {
            if ("text" in event) {
              answer += event.text;
              send({ type: "text", chunk: event.text });
            } else if (FORMS[event.tool] && !form) {
              form = FORMS[event.tool];
              send({ type: "tool", name: form });
            }
          }
          if (cacheable && answer && !form)
            void setChatResponse(question, answer);
        }
        send({ type: "done" });
      } catch (error) {
        console.error("Chat failed", error);
        send({ type: "error", message: "The model did not answer" });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
