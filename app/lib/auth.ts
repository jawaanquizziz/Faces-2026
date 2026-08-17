import crypto from 'crypto';
import { requireEnv } from './env-guard';

// Secrets — must be set in environment. No hardcoded fallbacks.
// Dev: set in .env.local | Prod: set in deployment environment.
const JWT_SECRET     = requireEnv('JWT_SECRET',     'dev_jwt_secret_change_me_in_env_local');
const ADMIN_SECRET   = requireEnv('ADMIN_SECRET',   'dev_admin_secret_change_me_in_env_local');
const OFFLINE_SECRET = requireEnv('OFFLINE_SECRET', 'dev_offline_secret_change_me_in_env_local');
const FAIRS_SECRET   = requireEnv('FAIRS_SECRET',   'dev_fairs_secret_change_me_in_env_local');


// Token lifetime constants
const USER_TOKEN_TTL_SECONDS  = 60 * 60 * 24 * 365 * 10; // 10 years (Permanent Student Login)
const ADMIN_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 365 * 10; // 10 years
const DESK_TOKEN_TTL_SECONDS  = 60 * 60 * 24 * 365 * 10; // 10 years

/**
 * Hashes a plaintext password using Node.js scrypt algorithm with a 16-byte random salt.
 * Format returned: `saltHex:hashHex`
 */
export function hashPassword(password: string): string {
  if (!password) return '';
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
}

/**
 * Verifies a plaintext password against a stored hashed string (`salt:hash`).
 * Also supports backward compatibility for legacy unhashed passwords.
 */
export function verifyPassword(password: string, storedHash: string): { matches: boolean; isLegacy: boolean } {
  if (!password || !storedHash) return { matches: false, isLegacy: false };

  // Check if storedHash is in salt:hash format
  if (storedHash.includes(':')) {
    const colonIdx = storedHash.indexOf(':');
    const salt = storedHash.slice(0, colonIdx);
    const hash = storedHash.slice(colonIdx + 1);

    try {
      const derivedKey = crypto.scryptSync(password, salt, 64);
      const hashBuffer = Buffer.from(hash, 'hex');
      const keyBuffer  = derivedKey;

      // Both buffers must be the same length for timingSafeEqual
      if (hashBuffer.length === keyBuffer.length && hashBuffer.length > 0) {
        if (crypto.timingSafeEqual(hashBuffer, keyBuffer)) {
          return { matches: true, isLegacy: false };
        }
      }
    } catch {
      // Fall through to legacy check
    }
  }

  // Fallback for legacy unhashed passwords
  if (password === storedHash) {
    return { matches: true, isLegacy: true };
  }

  return { matches: false, isLegacy: false };
}

/**
 * Signs a payload into an HMAC SHA-256 JWT-compatible token string.
 * Always includes `iat` (issued-at) and `exp` (expiry) claims.
 */
export function signToken(
  payload: object,
  secret: string = JWT_SECRET,
  ttlSeconds: number = USER_TOKEN_TTL_SECONDS
): string {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body   = Buffer.from(JSON.stringify({
    ...payload,
    iat: now,
    exp: now + ttlSeconds,
  })).toString('base64url');

  const signature = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${body}`)
    .digest('base64url');

  return `${header}.${body}.${signature}`;
}

/**
 * Verifies an HMAC SHA-256 token string.
 * Returns null if: signature invalid, malformed, or token is expired.
 */
export function verifyToken<T = any>(token: string, secret: string = JWT_SECRET): T | null {
  if (!token || typeof token !== 'string') return null;

  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [header, body, signature] = parts;

  // Recompute expected signature
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${body}`)
    .digest('base64url');

  // Compare decoded Buffers of the same encoding to avoid length mismatch
  const sigBuf      = Buffer.from(signature,    'base64url');
  const expectedBuf = Buffer.from(expectedSig,  'base64url');

  if (
    sigBuf.length === 0 ||
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  let payload: any;
  try {
    payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch {
    return null;
  }

  // Check expiry
  const now = Math.floor(Date.now() / 1000);
  if (typeof payload.exp === 'number' && payload.exp < now) {
    return null; // Token expired
  }

  return payload as T;
}

/**
 * Extract token from Authorization header or a named cookie.
 */
export function extractToken(request: Request, cookieName: string): string | null {
  // 1. Try Authorization: Bearer <token>
  const authHeader = request.headers.get('Authorization') || request.headers.get('authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.substring(7).trim();
  }

  // 2. Try Cookie header
  const cookieHeader = request.headers.get('Cookie') || request.headers.get('cookie') || '';
  if (cookieHeader) {
    for (const cookieStr of cookieHeader.split(';')) {
      const eqIdx = cookieStr.indexOf('=');
      if (eqIdx === -1) continue;
      const name = cookieStr.slice(0, eqIdx).trim();
      if (name === cookieName) {
        return decodeURIComponent(cookieStr.slice(eqIdx + 1).trim());
      }
    }
  }

  return null;
}

/**
 * Verify Admin authorization. Throws UNAUTHORIZED_ADMIN if invalid or expired.
 */
export function verifyAdminAuth(request: Request): { role: string; email?: string } {
  const token   = extractToken(request, 'faces_admin_token');
  const payload = verifyToken(token || '', ADMIN_SECRET);

  if (!payload || payload.role !== 'admin') {
    throw new Error('UNAUTHORIZED_ADMIN');
  }

  return payload;
}

/**
 * Verify Offline Registration Desk authorization (or admin fallback).
 * Throws UNAUTHORIZED_DESK if invalid or expired.
 */
export function verifyOfflineDeskAuth(request: Request): { role: string } {
  // Admins can also perform desk actions
  const adminToken   = extractToken(request, 'faces_admin_token');
  const adminPayload = verifyToken(adminToken || '', ADMIN_SECRET);
  if (adminPayload && adminPayload.role === 'admin') {
    return { role: 'admin' };
  }

  const token   = extractToken(request, 'faces_offline_token');
  const payload = verifyToken(token || '', OFFLINE_SECRET);

  if (!payload || (payload.role !== 'offline_desk' && payload.role !== 'admin')) {
    throw new Error('UNAUTHORIZED_DESK');
  }

  return payload;
}

/**
 * Verify Fairs Registration Desk authorization (or admin fallback).
 * Throws UNAUTHORIZED_FAIRS if invalid or expired.
 */
export function verifyFairsAuth(request: Request): { role: string } {
  // Admins can also perform fairs desk actions
  const adminToken   = extractToken(request, 'faces_admin_token');
  const adminPayload = verifyToken(adminToken || '', ADMIN_SECRET);
  if (adminPayload && adminPayload.role === 'admin') {
    return { role: 'admin' };
  }

  const token   = extractToken(request, 'faces_fairs_token');
  const payload = verifyToken(token || '', FAIRS_SECRET);

  if (!payload || (payload.role !== 'fairs' && payload.role !== 'admin')) {
    throw new Error('UNAUTHORIZED_FAIRS');
  }

  return payload;
}

/**
 * Verify Student authorization. Throws UNAUTHORIZED_USER if invalid or expired.
 */
export function verifyUserAuth(request: Request): { rollNo: string; email: string; exp: number } {
  const token   = extractToken(request, 'faces_user_token');
  const payload = verifyToken(token || '', JWT_SECRET);

  if (!payload || !payload.rollNo) {
    throw new Error('UNAUTHORIZED_USER');
  }

  return payload;
}

export { JWT_SECRET, ADMIN_SECRET, OFFLINE_SECRET, FAIRS_SECRET, ADMIN_TOKEN_TTL_SECONDS, DESK_TOKEN_TTL_SECONDS, USER_TOKEN_TTL_SECONDS };

