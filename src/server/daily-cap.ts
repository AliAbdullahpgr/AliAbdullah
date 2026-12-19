import "server-only";

import { liveRedis, redisFailed } from "~/server/ratelimit";

/** Caps what one day can cost the API plan, across all visitors. */
const ANSWERS_PER_DAY = 300;

/** This instance's own count, used when Redis cannot be reached. */
let local = { day: "", used: 0 };

/** Counts one answer. True once today's are used up. */
export async function overDailyCap() {
  const day = new Date().toISOString().slice(0, 10);
  if (local.day !== day) local = { day, used: 0 };
  local.used++;
  const offline = local.used > ANSWERS_PER_DAY;
  const redis = liveRedis();
  if (!redis) return offline;
  try {
    const key = `chat-answers:${day}`;
    const used = await redis.incr(key);
    if (used === 1) await redis.expire(key, 172_800);
    return used > ANSWERS_PER_DAY;
  } catch (error) {
    redisFailed(error);
    return offline;
  }
}
