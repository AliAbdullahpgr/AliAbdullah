import "server-only";

import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { generateText } from "ai";

const MODEL = "deepseek/deepseek-v4.1-flash";
/** The same model on quicker servers: first for the hero agents, second for the chat. */
const FAST_MODEL = "deepseek/deepseek-v4.1-flash-fast";

const commandcode = createOpenAICompatible({
  name: "commandcode",
  baseURL: "https://api.commandcode.ai/provider/v1",
  apiKey: process.env.COMMANDCODE_API_KEY,
  includeUsage: true,
  // Without thinking first, a short reply takes about 3 seconds instead of 5 to 45.
  transformRequestBody: (body) => ({ ...body, reasoning_effort: "off" }),
});

/** In the order they are tried. */
export const CHAT_MODELS = [commandcode(MODEL), commandcode(FAST_MODEL)];
const QUICK_MODELS = [commandcode(FAST_MODEL), commandcode(MODEL)];

/** One short answer for someone who is waiting. Slow or failed, the other model tries. */
export async function askQuickly(instructions: string, prompt: string) {
  let failure: unknown;
  for (const model of QUICK_MODELS) {
    try {
      const { text } = await generateText({
        model,
        instructions,
        prompt,
        temperature: 0.9,
        maxOutputTokens: 2000,
        maxRetries: 0,
        timeout: 8_000,
      });
      if (text) return text;
      failure = new Error(`${model.modelId} sent an empty answer`);
    } catch (error) {
      failure = error;
    }
    console.warn(`Quick request failed on ${model.modelId}`, failure);
  }
  throw failure;
}
