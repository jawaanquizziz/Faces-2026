import { Redis } from '@upstash/redis';

// Initialize Upstash Redis client if credentials exist in environment variables
const redisUrl = process.env.UPSTASH_REDIS_REST_URL || '';
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || '';

export const isRedisConfigured = Boolean(
  redisUrl && 
  redisToken && 
  redisUrl !== 'https://your-upstash-redis-url.upstash.io' &&
  redisToken !== 'your-upstash-redis-token'
);

export const redis = isRedisConfigured
  ? new Redis({
      url: redisUrl,
      token: redisToken,
    })
  : null;

/**
 * Helper to fetch cached data from Redis.
 * Returns null if Redis is not configured or on failure.
 */
export async function getCache<T>(key: string): Promise<T | null> {
  if (!redis) return null;
  try {
    const cached = await redis.get<T>(key);
    return cached ?? null;
  } catch (error) {
    console.warn(`Redis getCache failed for key [${key}]:`, error);
    return null;
  }
}

/**
 * Helper to set cache data in Redis with an optional TTL (in seconds, default: 300s / 5min).
 */
export async function setCache<T>(key: string, value: T, ttlSeconds: number = 300): Promise<void> {
  if (!redis) return;
  try {
    await redis.set(key, value, { ex: ttlSeconds });
  } catch (error) {
    console.warn(`Redis setCache failed for key [${key}]:`, error);
  }
}

/**
 * Helper to delete a single key or pattern from Redis cache.
 */
export async function invalidateCache(key: string): Promise<void> {
  if (!redis) return;
  try {
    await redis.del(key);
  } catch (error) {
    console.warn(`Redis invalidateCache failed for key [${key}]:`, error);
  }
}
