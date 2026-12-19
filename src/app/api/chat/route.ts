import { db } from "~/server/db";
import { getChatResponse, setChatResponse } from "~/server/chat-cache";
import { buildSystemPrompt } from "~/server/chat-prompt";
import {
  streamChat,
  type ModelMessage,
  type ModelTool,
} from "~/server/commandcode";
import { skinOf } from "~/app/chat/_components/skins";
import { overDailyCap } from "~/server/daily-cap";
import { rateLimitters } from "~/server/ratelimit";

export const runtime = "nodejs";
export const maxDuration = 100;

const MAX_QUESTION = 600;
const MAX_REPLY = 2000;
const MAX_TURNS = 12;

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
  voice?: string;
}

const problem = (error: string, status: number) =>
  Response.json({ error }, { status });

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
  const voice = skinOf(body.voice);
  // Cached answers are in the plain voice, so other voices always ask the model.
  const cacheable = history.length === 0 && !voice.voice;
  const cached = cacheable ? await getChatResponse(question) : null;

  if (!cached && (await overDailyCap()))
    return problem("The chat has had a busy day", 429);

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      let open = true;
      // A visitor who leaves mid-answer closes the stream; the rest is dropped.
      const send = (event: Record<string, unknown>) => {
        if (!open) return;
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
        } catch {
          open = false;
        }
      };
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
          const styled = voice.voice
            ? `${system}\n\nTone: ${voice.voice} Keep every fact exactly as given above, keep it short, and never claim to be that product.`
            : system;
          let answer = "";
          let form: string | undefined;
          for await (const event of streamChat(
            [
              { role: "system", content: styled },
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
        if (open) controller.close();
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
