import {
  createUIMessageStream,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  tool,
  type ModelMessage,
} from "ai";
import { z } from "zod";
import { skinOf } from "~/app/chat/_components/skins";
import type { ChatMessage, Form, ProjectCard } from "~/lib/chat-message";
import { WORK } from "~/lib/portfolio";
import {
  buildSystemPrompt,
  NEXT_MARK,
  PROMPT_VERSION,
} from "~/server/chat-prompt";
import { CHAT_MODELS } from "~/server/commandcode";
import { overDailyCap } from "~/server/daily-cap";
import { db } from "~/server/db";
import { queryFacts } from "~/server/facts";
import { rateLimitters } from "~/server/ratelimit";

export const runtime = "nodejs";
export const maxDuration = 100;

const MAX_QUESTION = 600;
const MAX_REPLY = 2000;
const MAX_TURNS = 12;
/** Model calls for one answer: up to three lookups, then the answer itself. */
const MAX_STEPS = 4;
const MAX_CARDS = 3;
/** Characters held back at the start of a step, in case they only announce a lookup. */
const HELD = 60;

const bodySchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), text: z.string() }))
    .min(1)
    .max(200),
  voice: z.string().optional(),
});

const tools = {
  query_facts: tool({
    description:
      "Look up facts about Ali with one read-only SQLite SELECT query.",
    inputSchema: z.object({ sql: z.string().describe("One SELECT statement") }),
    execute: async ({ sql }) => {
      const result = await queryFacts(sql);
      console.info("chat.query", {
        sql,
        ...("error" in result
          ? { error: result.error }
          : { rows: result.rows.length }),
      });
      return result;
    },
  }),
  send_message: tool({
    description:
      "Open a form where the visitor writes an email to Ali. Use it when they want to contact Ali or leave a message.",
    inputSchema: z.object({}),
    execute: () => "The form is open below your answer.",
  }),
  schedule_meeting: tool({
    description:
      "Open a form where the visitor asks Ali for a call. Use it when they want a call or a meeting.",
    inputSchema: z.object({}),
    execute: () => "The form is open below your answer.",
  }),
};

/** Tool names as the chat page knows them. */
const FORMS: Record<string, Form> = {
  send_message: "message",
  schedule_meeting: "meeting",
};

/** The projects an answer names, in the order it names them. */
function cardsFor(answer: string): ProjectCard[] {
  return WORK.map((work) => ({ work, at: answer.indexOf(work.title) }))
    .filter(({ at }) => at >= 0)
    .sort((a, b) => a.at - b.at)
    .slice(0, MAX_CARDS)
    .map(({ work: { slug, title, line, shots } }) => ({
      slug,
      title,
      line,
      image: shots[0] && { src: shots[0].src, alt: shots[0].alt },
    }));
}

const NOW_QUESTION = "What is Ali doing right now?";
const ASKS_NOW = /(doing|working on) (right )?now/i;

/** How much of the text is safe to show: up to the follow-up mark, or to what may become it. */
function shownLength(text: string) {
  const mark = text.indexOf(NEXT_MARK);
  if (mark >= 0) return mark;
  for (let n = Math.min(NEXT_MARK.length - 1, text.length); n > 0; n--)
    if (NEXT_MARK.startsWith(text.slice(-n))) return text.length - n;
  return text.length;
}

/**
 * The questions to offer next. Until Ali's job has come up, the first one always
 * asks about it; afterwards that question has been answered and is left out.
 */
function followUps(text: string, jobKnown: boolean) {
  const mark = text.indexOf(NEXT_MARK);
  const offered = mark < 0 ? "" : text.slice(mark + NEXT_MARK.length);
  const questions = offered
    .split(/[|\n]/)
    .map((q) => q.replace("</next>", "").trim())
    .filter((q) => q.length > 3 && q.length <= 120 && !ASKS_NOW.test(q));
  return [...(jobKnown ? [] : [NOW_QUESTION]), ...questions].slice(0, 3);
}

const problem = (error: string, status: number) =>
  Response.json({ error }, { status });

export async function POST(req: Request) {
  if (!process.env.COMMANDCODE_API_KEY)
    return problem("Chat is not set up", 500);

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return problem("Invalid request body", 400);
  }
  const body = bodySchema.safeParse(json);
  if (!body.success) return problem("Invalid request body", 400);

  const turns = body.data.messages;
  const last = turns.at(-1);
  const question = last?.role === "user" ? last.text.trim() : "";
  if (!question) return problem("Empty message", 400);
  if (question.length > MAX_QUESTION) return problem("Message too long", 413);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const { success } = await rateLimitters.strict.limit(
    `chat:${ip ?? "unknown"}`,
  );
  if (!success) return problem("Too many messages", 429);
  if (await overDailyCap()) return problem("The chat has had a busy day", 429);

  const messages: ModelMessage[] = [
    ...turns
      .slice(0, -1)
      .filter((m) => m.text.trim())
      .slice(-MAX_TURNS)
      .map(({ role, text }) => ({ role, content: text.slice(0, MAX_REPLY) })),
    { role: "user", content: question },
  ];
  const startedAt = Date.now();

  const stream = createUIMessageStream<ChatMessage>({
    onError: (error) => {
      console.error("Chat failed", error);
      return "The model did not answer";
    },
    execute: async ({ writer }) => {
      const [config, contact] = await Promise.all([
        db.chatConfig.findFirst(),
        db.siteConfig.findUnique({ where: { key: "contact.email" } }),
      ]);
      const instructions = buildSystemPrompt({
        base: config?.systemPrompt ?? "",
        email: contact?.value,
        voice: skinOf(body.data.voice).voice,
      });

      const id = "answer";
      let raw = "";
      let shown = 0;
      let form: Form | undefined;
      const show = (end: number) => {
        if (end <= shown) return;
        if (shown === 0) writer.write({ type: "text-start", id });
        writer.write({ type: "text-delta", id, delta: raw.slice(shown, end) });
        shown = end;
      };

      for (const [attempt, model] of CHAT_MODELS.entries()) {
        raw = "";
        form = undefined;
        try {
          const result = streamText({
            model,
            instructions,
            messages,
            tools,
            temperature: 0.4,
            maxOutputTokens: 2000,
            maxRetries: 0,
            stopWhen: [
              isStepCount(MAX_STEPS),
              // A form that already came with words needs no second round of them.
              ({ steps }) =>
                steps.at(-1)?.toolCalls.some((c) => c.toolName in FORMS) ===
                  true && raw.trim().length > 0,
            ],
            // The last step has to be words, not another lookup.
            prepareStep: ({ stepNumber }) =>
              stepNumber === MAX_STEPS - 1 ? { toolChoice: "none" } : undefined,
            timeout: { firstChunkMs: 8_000, chunkMs: 8_000, totalMs: 45_000 },
            abortSignal: req.signal,
            // Errors are handled where the stream is read.
            onError: () => undefined,
          });
          let steps = 0;
          let stepStart = 0;
          for await (const part of result.stream) {
            if (part.type === "error") throw part.error;
            if (part.type === "abort") throw new Error("The model timed out");
            if (part.type === "finish-step") {
              steps++;
              show(shownLength(raw));
              // Words from two steps must not run together.
              if (/\S$/.test(raw)) raw += " ";
              stepStart = raw.length;
            }
            if (part.type === "tool-call") {
              form ??= FORMS[part.toolName];
              // "Let me look that up" says nothing, so it is dropped.
              if (part.toolName === "query_facts" && shown <= stepStart)
                raw = raw.slice(0, stepStart);
            }
            if (part.type === "text-delta") {
              raw += part.text;
              if (raw.length - stepStart > HELD) show(shownLength(raw));
            }
          }
          if (!raw.trim() && !form) throw new Error("Empty answer");
          const usage = await result.totalUsage;
          console.info("chat.answer", {
            prompt: PROMPT_VERSION,
            model: model.modelId,
            steps,
            ms: Date.now() - startedAt,
            inputTokens: usage.inputTokens,
            outputTokens: usage.outputTokens,
          });
          break;
        } catch (error) {
          // Another model may take over only while the visitor has seen nothing.
          const final = attempt === CHAT_MODELS.length - 1;
          if (shown > 0 || final || req.signal.aborted) throw error;
          console.warn(`Chat request failed on ${model.modelId}`, error);
        }
      }

      const mark = raw.indexOf(NEXT_MARK);
      show(mark >= 0 ? mark : raw.length);
      if (shown > 0) writer.write({ type: "text-end", id });

      if (form) {
        writer.write({ type: "data-form", data: form });
      } else {
        const cards = cardsFor(raw.slice(0, shown));
        if (cards.length) writer.write({ type: "data-projects", data: cards });
        const next = followUps(
          raw,
          [...turns.map((t) => t.text), raw.slice(0, shown)].some((t) =>
            t.includes("VieroMind"),
          ),
        );
        if (next.length) writer.write({ type: "data-next", data: next });
      }
      writer.write({
        type: "message-metadata",
        messageMetadata: {
          took: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
        },
      });
    },
  });

  return createUIMessageStreamResponse({ stream });
}
