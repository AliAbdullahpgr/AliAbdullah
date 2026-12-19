import "server-only";

import { redis } from "~/server/ratelimit";

/** Caps what one day can cost the API plan, across all visitors. */
const ANSWERS_PER_DAY = 300;

/** Counts one answer. True once today's are used up. */
export async function overDailyCap() {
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
