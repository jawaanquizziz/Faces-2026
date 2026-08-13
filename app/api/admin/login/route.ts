import { NextResponse } from 'next/server';
import { getUsersFromDb, saveUserToDb } from '../../../lib/db';
import {
  signToken,
  ADMIN_SECRET,
  ADMIN_TOKEN_TTL_SECONDS,
  verifyPassword,
  hashPassword,
} from '../../../lib/auth';
import { checkRateLimit, getClientIp } from '../../../lib/rateLimit';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = await checkRateLimit(ip, 'admin_login', 5, 60);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many admin login attempts. Please try again in ${rl.resetSeconds} seconds.` },
        { status: 429 }
      );
    }

    const { email, password } = await request.json();

    const emailInput    = (email    || '').trim().toLowerCase();
    const passwordInput = (password || '').trim();

    if (!emailInput || !passwordInput) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    let authenticatedAdmin: { fullName: string; email: string; role: string } | null = null;

    // ──────────────────────────────────────────────────────────────────────────
    // 1. Primary: check env-defined admin credential
    //    Set ADMIN_EMAIL and ADMIN_PASSWORD_HASH in .env.local / deployment env.
    //    Generate the hash once with: npx tsx scripts/gen-admin-hash.ts <password>
    // ──────────────────────────────────────────────────────────────────────────
    const envAdminEmail    = (process.env.ADMIN_EMAIL         || '').toLowerCase();
    const envAdminPassHash =  process.env.ADMIN_PASSWORD_HASH || '';

    if (envAdminEmail && envAdminPassHash && emailInput === envAdminEmail) {
      const authResult = verifyPassword(passwordInput, envAdminPassHash);
      if (authResult.matches) {
        authenticatedAdmin = {
          fullName: process.env.ADMIN_DISPLAY_NAME || 'Festival Admin',
          email:    envAdminEmail,
          role:     'admin',
        };
      }
    }

    // ──────────────────────────────────────────────────────────────────────────
    // 2. Fallback: check database for a user with role='admin'
    //    (supports additional admin accounts created via the admin panel)
    // ──────────────────────────────────────────────────────────────────────────
    if (!authenticatedAdmin) {
      const users  = await getUsersFromDb();
      const dbAdmin = users.find((u: any) => {
        const isAdminRole = u.role === 'admin' || u.branch === 'ADMIN';
        const matchEmail  = u.email?.toLowerCase() === emailInput;
        return isAdminRole && matchEmail;
      });

      if (dbAdmin && dbAdmin.password) {
        const authResult = verifyPassword(passwordInput, dbAdmin.password);
        if (authResult.matches) {
          // Auto-rehash legacy plaintext password
          if (authResult.isLegacy) {
            dbAdmin.password = hashPassword(passwordInput);
          }
          dbAdmin.lastLoginAt = new Date().toISOString();
          await saveUserToDb(dbAdmin);

          authenticatedAdmin = {
            fullName: dbAdmin.fullName || 'Admin',
            email:    dbAdmin.email,
            role:     'admin',
          };
        }
      }
    }

    if (!authenticatedAdmin) {
      // Generic error — don't reveal whether email exists
      return NextResponse.json(
        { error: 'Invalid credentials.' },
        { status: 401 }
      );
    }

    // Issue a signed JWT — valid for ADMIN_TOKEN_TTL_SECONDS (8 hours)
    const token = signToken(
      { role: 'admin', email: authenticatedAdmin.email },
      ADMIN_SECRET,
      ADMIN_TOKEN_TTL_SECONDS
    );

    const response = NextResponse.json({
      success: true,
      message: 'Admin authenticated successfully.',
      admin: authenticatedAdmin,
      // NOTE: token is intentionally NOT returned in the body.
      // It is set as an HttpOnly cookie below.
    });

    response.cookies.set('faces_admin_token', token, {
      httpOnly: true,
      secure:   process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge:   ADMIN_TOKEN_TTL_SECONDS,
      path:     '/',
    });

    return response;
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Admin login failed.' },
      { status: 500 }
    );
  }
}
