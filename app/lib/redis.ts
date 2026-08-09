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

export async function getCache<T>(key: string): Promise<T | null> {
  if (!redis) return null;
  try {
    const cached = await redis.get<T>(key);
    if (!cached) return null;

    if (typeof cached === 'string') {
      try {
        return JSON.parse(cached) as T;
      } catch {
        return cached as unknown as T;
      }
    }
    return cached;
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn(`Redis getCache fallback for key [${key}]:`, error);
    }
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
    if (process.env.NODE_ENV !== 'production') {
      console.warn(`Redis setCache fallback for key [${key}]:`, error);
    }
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
    if (process.env.NODE_ENV !== 'production') {
      console.warn(`Redis invalidateCache fallback for key [${key}]:`, error);
    }
  }
}
