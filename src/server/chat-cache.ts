import { liveRedis, redisFailed } from "~/server/ratelimit";

const CACHE_TTL = 600; // 10 minutes

export async function getChatResponse(prompt: string): Promise<string | null> {
  const redis = liveRedis();
  if (!redis) return null;
  try {
    const key = `chat:${prompt.toLowerCase().trim()}`;
    const cached = await redis.get<string>(key);
    return cached;
  } catch (error) {
    redisFailed(error);
    return null;
  }
}

export async function setChatResponse(prompt: string, response: string): Promise<void> {
  const redis = liveRedis();
  if (!redis) return;
  try {
    const key = `chat:${prompt.toLowerCase().trim()}`;
    await redis.set(key, response, { ex: CACHE_TTL });
  } catch (error) {
    redisFailed(error);
    // Fail silently — caching is optional
  }
}
