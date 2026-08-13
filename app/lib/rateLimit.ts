import { getCache, setCache } from './redis';

interface RateLimitStore {
  [key: string]: { count: number; resetAt: number };
}

const memoryStore: RateLimitStore = {};

/**
 * Clean up expired memory store entries every 60 seconds.
 */
setInterval(() => {
  const now = Date.now();
  for (const key in memoryStore) {
    if (memoryStore[key].resetAt <= now) {
      delete memoryStore[key];
    }
  }
}, 60000);

/**
 * Get client IP address from request headers.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for') || request.headers.get('X-Forwarded-For');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = request.headers.get('x-real-ip') || request.headers.get('X-Real-IP');
  if (realIp) {
    return realIp.trim();
  }
  return '127.0.0.1';
}

/**
 * Checks sliding window rate limit for an IP and action.
 * Returns { allowed: boolean, remaining: number, resetSeconds: number }
 */
export async function checkRateLimit(
  ip: string,
  action: string,
  maxRequests: number = 5,
  windowSeconds: number = 60
): Promise<{ allowed: boolean; remaining: number; resetSeconds: number }> {
  const key = `ratelimit:${action}:${ip}`;
  const now = Date.now();

  // 1. Try Redis cache if available
  try {
    const cached = await getCache<{ count: number; resetAt: number }>(key);
    if (cached) {
      if (cached.resetAt <= now) {
        await setCache(key, { count: 1, resetAt: now + windowSeconds * 1000 }, windowSeconds);
        return { allowed: true, remaining: maxRequests - 1, resetSeconds: windowSeconds };
      }

      if (cached.count >= maxRequests) {
        const resetSeconds = Math.ceil((cached.resetAt - now) / 1000);
        return { allowed: false, remaining: 0, resetSeconds: Math.max(1, resetSeconds) };
      }

      const newCount = cached.count + 1;
      const remainingSeconds = Math.ceil((cached.resetAt - now) / 1000);
      await setCache(key, { count: newCount, resetAt: cached.resetAt }, Math.max(1, remainingSeconds));
      return { allowed: true, remaining: maxRequests - newCount, resetSeconds: Math.max(1, remainingSeconds) };
    }
  } catch {
    // Fall back to in-memory store if Redis is unavailable
  }

  // 2. In-Memory fallback store
  const entry = memoryStore[key];
  if (!entry || entry.resetAt <= now) {
    memoryStore[key] = { count: 1, resetAt: now + windowSeconds * 1000 };
    return { allowed: true, remaining: maxRequests - 1, resetSeconds: windowSeconds };
  }

  if (entry.count >= maxRequests) {
    const resetSeconds = Math.ceil((entry.resetAt - now) / 1000);
    return { allowed: false, remaining: 0, resetSeconds: Math.max(1, resetSeconds) };
  }

  entry.count += 1;
  const resetSeconds = Math.ceil((entry.resetAt - now) / 1000);
  return { allowed: true, remaining: maxRequests - entry.count, resetSeconds: Math.max(1, resetSeconds) };
}
