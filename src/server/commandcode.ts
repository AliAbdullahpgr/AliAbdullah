import "server-only";

const ENDPOINT = "https://api.commandcode.ai/provider/v1/chat/completions";
const MODEL = "deepseek/deepseek-v4.1-flash";
/** The same model on quicker servers: first for the hero agents, second for the chat. */
const RETRY_MODEL = "deepseek/deepseek-v4.1-flash-fast";

interface Settings {
  temperature: number;
  effort: "off" | "low";
  timeout: number;
}

/** How long the first words may take before the other model is tried. */
const FIRST_WORDS_MS = 8_000;

const CHAT: Settings = { temperature: 0.4, effort: "off", timeout: 45_000 };
/** Without thinking first, a short reply takes about 3 seconds instead of 5 to 45. */
const QUICK: Settings = { temperature: 0.9, effort: "off", timeout: 8_000 };

export interface ModelMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ModelTool {
  name: string;
  description: string;
}

type ModelEvent = { text: string } | { tool: string };

interface Chunk {
  choices?: {
    delta?: {
      content?: string | null;
      tool_calls?: { function?: { name?: string } }[];
    };
  }[];
}

async function* streamOnce(
  model: string,
  messages: ModelMessage[],
  tools: ModelTool[],
  { temperature, effort, timeout }: Settings,
): AsyncGenerator<ModelEvent> {
  // A stalled request is dropped after FIRST_WORDS_MS, so the other model gets a turn.
  const stall = new AbortController();
  const waiting = setTimeout(() => stall.abort(), FIRST_WORDS_MS);
  try {
    yield* readStream(model, messages, tools, { temperature, effort, timeout }, stall.signal, () => clearTimeout(waiting));
  } finally {
    clearTimeout(waiting);
  }
}

async function* readStream(
  model: string,
  messages: ModelMessage[],
  tools: ModelTool[],
  { temperature, effort, timeout }: Settings,
  stall: AbortSignal,
  started: () => void,
): AsyncGenerator<ModelEvent> {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${process.env.COMMANDCODE_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages,
      stream: true,
      reasoning_effort: effort,
      temperature,
      // Covers the model's thinking as well as the short answer.
      max_tokens: 2000,
      ...(tools.length > 0 && {
        tools: tools.map(({ name, description }) => ({
          type: "function",
          function: {
            name,
            description,
            parameters: { type: "object", properties: {} },
          },
        })),
      }),
    }),
    signal: AbortSignal.any([AbortSignal.timeout(timeout), stall]),
  });
  if (!response.ok || !response.body) {
    const detail = (await response.text()).slice(0, 300);
    throw new Error(`Command Code API ${response.status}: ${detail}`);
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) return;
    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const data = line.replace(/^data:\s*/, "").trim();
      if (!line.startsWith("data:") || !data) continue;
      if (data === "[DONE]") return;
      const delta = (JSON.parse(data) as Chunk).choices?.[0]?.delta;
      if (delta?.content || delta?.tool_calls) started();
      if (delta?.content) yield { text: delta.content };
      for (const call of delta?.tool_calls ?? [])
        if (call.function?.name) yield { tool: call.function.name };
    }
  }
}

async function askOnce(model: string, messages: ModelMessage[]) {
  let answer = "";
  for await (const event of streamOnce(model, messages, [], QUICK))
    if ("text" in event) answer += event.text;
  if (!answer) throw new Error(`${model} sent an empty answer`);
  return answer;
}

/** One short answer for someone who is waiting. Slow or failed, the other model tries. */
export async function askQuickly(messages: ModelMessage[]) {
  try {
    return await askOnce(RETRY_MODEL, messages);
  } catch (error) {
    console.warn(`Quick request failed, retrying on ${MODEL}`, error);
    return askOnce(MODEL, messages);
  }
}

/** Streams an answer. A second model takes over only if nothing has been sent yet. */
export async function* streamChat(
  messages: ModelMessage[],
  tools: ModelTool[],
): AsyncGenerator<ModelEvent> {
  let started = false;
  try {
    for await (const event of streamOnce(MODEL, messages, tools, CHAT)) {
      started = true;
      yield event;
    }
    if (started) return;
  } catch (error) {
    if (started) throw error;
    console.warn(`Chat request failed, retrying on ${RETRY_MODEL}`, error);
  }
  yield* streamOnce(RETRY_MODEL, messages, tools, CHAT);
}
