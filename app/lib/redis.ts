/**
 * app/lib/redis.ts
 *
 * Unified Redis abstraction.
 * Priority:
 *   1. REDIS_URL (Docker redis:// container) uses ioredis over TCP
 *   2. UPSTASH_REDIS_REST_URL (cloud Upstash) uses @upstash/redis over HTTPS
 *   3. No-op (cache silently disabled)
 */

// Docker / standard Redis (ioredis)
import IORedis from 'ioredis';

// Upstash Redis (HTTP REST)
import { Redis as UpstashRedis } from '@upstash/redis';

const REDIS_URL           = process.env.REDIS_URL || '';
const UPSTASH_REDIS_URL   = process.env.UPSTASH_REDIS_REST_URL || '';
const UPSTASH_REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || '';

// Detect which backend is available
const useIoRedis =
  Boolean(REDIS_URL) &&
  REDIS_URL.startsWith('redis');

const useUpstash =
  !useIoRedis &&
  Boolean(UPSTASH_REDIS_URL) &&
  Boolean(UPSTASH_REDIS_TOKEN) &&
  UPSTASH_REDIS_URL !== 'https://your-upstash-redis-url.upstash.io' &&
  UPSTASH_REDIS_TOKEN !== 'your-upstash-redis-token';

export const isRedisConfigured = useIoRedis || useUpstash;

// Clients
let _ioRedis: IORedis | null = null;
let _upstash: UpstashRedis | null = null;

function getIoRedis(): IORedis {
  if (!_ioRedis) {
    _ioRedis = new IORedis(REDIS_URL, {
      maxRetriesPerRequest: 2,
      lazyConnect: false,
      enableOfflineQueue: false,
    });
    _ioRedis.on('error', (err: Error) => {
      if (!err.message.includes('ECONNREFUSED')) {
        console.error('[redis] ioredis error:', err.message);
      }
    });
  }
  return _ioRedis;
}

function getUpstash(): UpstashRedis {
  if (!_upstash) {
    _upstash = new UpstashRedis({ url: UPSTASH_REDIS_URL, token: UPSTASH_REDIS_TOKEN });
  }
  return _upstash;
}

export async function getCache<T>(key: string): Promise<T | null> {
  if (!isRedisConfigured) return null;
  try {
    if (useIoRedis) {
      const raw = await getIoRedis().get(key);
      if (raw == null) return null;
      try { return JSON.parse(raw) as T; } catch { return raw as unknown as T; }
    } else {
      const cached = await getUpstash().get<T>(key);
      if (cached == null) return null;
      if (typeof cached === 'string') {
        try { return JSON.parse(cached) as T; } catch { return cached as unknown as T; }
      }
      return cached;
    }
  } catch (error) {
    console.warn('[redis] getCache failed for [' + key + ']:', (error as Error).message);
    return null;
  }
}

export async function setCache<T>(key: string, value: T, ttlSeconds = 300): Promise<void> {
  if (!isRedisConfigured) return;
  try {
    const serialized = typeof value === 'string' ? value : JSON.stringify(value);
    if (useIoRedis) {
      await getIoRedis().set(key, serialized, 'EX', ttlSeconds);
    } else {
      await getUpstash().set(key, value, { ex: ttlSeconds });
    }
  } catch (error) {
    console.warn('[redis] setCache failed for [' + key + ']:', (error as Error).message);
  }
}

export async function invalidateCache(key: string): Promise<void> {
  if (!isRedisConfigured) return;
  try {
    if (useIoRedis) {
      await getIoRedis().del(key);
    } else {
      await getUpstash().del(key);
    }
  } catch (error) {
    console.warn('[redis] invalidateCache failed for [' + key + ']:', (error as Error).message);
  }
}
