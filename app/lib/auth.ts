import crypto from 'crypto';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET || 'faces_2026_super_secret_jwt_key_982374829';
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'faces_admin_super_secret_key_8492048';
const OFFLINE_SECRET = process.env.OFFLINE_SECRET || 'faces_offline_super_secret_key_1928374';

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
 * Also supports backward compatibility for legacy unhashed passwords, returning true if matched.
 */
export function verifyPassword(password: string, storedHash: string): { matches: boolean; isLegacy: boolean } {
  if (!password || !storedHash) return { matches: false, isLegacy: false };

  // Check if storedHash is in salt:hash format
  if (storedHash.includes(':')) {
    const parts = storedHash.split(':');
    if (parts.length === 2) {
      const salt = parts[0];
      const hash = parts[1];
      const derivedKey = crypto.scryptSync(password, salt, 64);
      const hashBuffer = Buffer.from(hash, 'hex');
      const keyBuffer = derivedKey;

      if (hashBuffer.length === keyBuffer.length && crypto.timingSafeEqual(hashBuffer, keyBuffer)) {
        return { matches: true, isLegacy: false };
      }
    }
  }

  // Fallback for legacy unhashed passwords
  if (password === storedHash) {
    return { matches: true, isLegacy: true };
  }

  return { matches: false, isLegacy: false };
}

/**
 * Signs a payload into an HMAC SHA-256 token string.
 */
export function signToken(payload: object, secret: string = JWT_SECRET): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({ ...payload, iat: Math.floor(Date.now() / 1000) })).toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${signature}`;
}

/**
 * Verifies an HMAC SHA-256 token string and returns the payload if valid.
 */
export function verifyToken<T = any>(token: string, secret: string = JWT_SECRET): T | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [header, body, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${body}`)
    .digest('base64url');

  const sigBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSig);

  if (sigBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(sigBuffer, expectedBuffer)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    return payload as T;
  } catch {
    return null;
  }
}

/**
 * Extract token from request cookie or Authorization header.
 */
export function extractToken(request: Request, cookieName: string): string | null {
  // 1. Try Authorization header
  const authHeader = request.headers.get('Authorization') || request.headers.get('authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.substring(7).trim();
  }

  // 2. Try Cookie header
  const cookieHeader = request.headers.get('Cookie') || request.headers.get('cookie') || '';
  if (cookieHeader) {
    const cookiesArr = cookieHeader.split(';');
    for (const cookieStr of cookiesArr) {
      const [name, ...valParts] = cookieStr.trim().split('=');
      if (name === cookieName) {
        return decodeURIComponent(valParts.join('='));
      }
    }
  }

  return null;
}

/**
 * Server-side middleware helper to verify Admin authorization.
 * Throws an error response or returns admin payload.
 */
export function verifyAdminAuth(request: Request): { role: string; email?: string } {
  const token = extractToken(request, 'faces_admin_token');
  const payload = verifyToken(token || '', ADMIN_SECRET);

  if (!payload || payload.role !== 'admin') {
    throw new Error('UNAUTHORIZED_ADMIN');
  }

  return payload;
}

/**
 * Server-side middleware helper to verify Offline Registration Desk authorization.
 */
export function verifyOfflineDeskAuth(request: Request): { role: string } {
  // First check if request has valid admin token (Admins can also perform desk actions)
  const adminToken = extractToken(request, 'faces_admin_token');
  const adminPayload = verifyToken(adminToken || '', ADMIN_SECRET);
  if (adminPayload && adminPayload.role === 'admin') {
    return { role: 'admin' };
  }

  const token = extractToken(request, 'faces_offline_token');
  const payload = verifyToken(token || '', OFFLINE_SECRET);

  if (!payload || (payload.role !== 'offline_desk' && payload.role !== 'admin')) {
    throw new Error('UNAUTHORIZED_DESK');
  }

  return payload;
}

/**
 * Server-side middleware helper to verify Student authorization.
 */
export function verifyUserAuth(request: Request): { rollNo: string; email: string } {
  const token = extractToken(request, 'faces_user_token');
  const payload = verifyToken(token || '', JWT_SECRET);

  if (!payload || !payload.rollNo) {
    throw new Error('UNAUTHORIZED_USER');
  }

  return payload;
}

export { JWT_SECRET, ADMIN_SECRET, OFFLINE_SECRET };
