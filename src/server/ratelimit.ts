import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Graceful fallback for local development if Upstash env vars are missing
const hasRedisEnv = !!process.env.UPSTASH_REDIS_REST_URL && !!process.env.UPSTASH_REDIS_REST_TOKEN;

if (!hasRedisEnv && process.env.NODE_ENV === "production") {
  console.warn("⚠️  WARNING: UPSTASH_REDIS_REST_URL is missing. Rate limiting is disabled in PRODUCTION.");
} else if (!hasRedisEnv) {
  console.info("ℹ️  INFO: Upstash Redis env vars missing. Rate limiting bypassed for local development.");
}

// No retries: a dead Redis should cost one quick failure, not seconds of backoff.
export const redis = hasRedisEnv ? Redis.fromEnv({ retry: false }) : null;

let downUntil = 0;

/** Redis, unless it failed in the last 10 minutes. */
export const liveRedis = () => (Date.now() < downUntil ? null : redis);

/** Stops asking Redis for a while after it fails. */
export function redisFailed(error: unknown) {
  if (Date.now() >= downUntil) console.warn("Redis unreachable, using memory for 10 minutes", error);
  downUntil = Date.now() + 600_000;
}

interface Limiter {
  limit: (id: string) => Promise<{ success: boolean }>;
}

/**
 * Counts in this server's memory. It only sees its own instance, so it is a
 * floor, used when Redis is missing or cannot be reached.
 */
function memoryLimiter(max: number, windowMs: number): Limiter {
  const hits = new Map<string, number[]>();
  return {
    async limit(id) {
      const now = Date.now();
      const recent = (hits.get(id) ?? []).filter((t) => now - t < windowMs);
      recent.push(now);
      hits.set(id, recent);
      if (hits.size > 5000) hits.clear();
      return { success: recent.length <= max };
    },
  };
}

/** Redis when it answers, memory when it does not, so a Redis outage never takes the site down. */
function limiter(max: number, seconds: number): Limiter {
  const local = memoryLimiter(max, seconds * 1000);
  if (!redis) return local;
  const shared = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(max, `${seconds} s`),
    analytics: true,
  });
  return {
    async limit(id) {
      if (!liveRedis()) return local.limit(id);
      try {
        return await shared.limit(id);
      } catch (error) {
        redisFailed(error);
        return local.limit(id);
      }
    },
  };
}

export const rateLimitters = {
  // Relaxed: 100 requests per 10 seconds (for general reads)
  public: limiter(100, 10),
  // Strict: 10 requests per 10 seconds (for mutations, admin actions, or auth)
  strict: limiter(10, 10),
};
