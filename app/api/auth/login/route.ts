import { NextResponse } from 'next/server';
import {
  getUsersFromDb,
  getUserProfileFromDb,
  saveUserToDb,
  saveToLoginRegistrations,
  getOfflineDeskPasswordFromDb,
  getFairsPasswordFromDb,
} from '../../../lib/db';
import {
  verifyPassword,
  hashPassword,
  signToken,
  JWT_SECRET,
  USER_TOKEN_TTL_SECONDS,
  ADMIN_SECRET,
  ADMIN_TOKEN_TTL_SECONDS,
  OFFLINE_SECRET,
  FAIRS_SECRET,
  DESK_TOKEN_TTL_SECONDS,
} from '../../../lib/auth';
import { checkRateLimit, getClientIp } from '../../../lib/rateLimit';


export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const body = await request.json().catch(() => ({}));
    const { rollNo, email, password } = body || {};

    // 1. ADMIN LOGIN FLOW
    if (email) {
      const rl = await checkRateLimit(ip, 'admin_login', 5, 60);
      if (!rl.allowed) {
        return NextResponse.json(
          { error: `Too many admin login attempts. Please try again in ${rl.resetSeconds} seconds.` },
          { status: 429 }
        );
      }

      const emailInput = email.trim().toLowerCase();
      const passwordInput = (password || '').trim();

      if (!passwordInput) {
        return NextResponse.json({ error: 'Password is required.' }, { status: 400 });
      }

      // 0. FAIRS DESK LOGIN FLOW (rushmania@faces)
      if (emailInput === 'rushmania@faces') {
        const fairsPassword = await getFairsPasswordFromDb();
        if (passwordInput !== fairsPassword) {
          return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
        }

        const token = signToken(
          { role: 'fairs', email: 'rushmania@faces' },
          FAIRS_SECRET,
          ADMIN_TOKEN_TTL_SECONDS
        );

        const isHttps = request.url.startsWith('https://') || request.headers.get('x-forwarded-proto') === 'https';

        const response = NextResponse.json({
          success: true,
          role: 'fairs',
          message: 'Fairs desk authenticated successfully.',
          token,
        });

        response.cookies.set('faces_fairs_token', token, {
          httpOnly: true,
          secure: isHttps,
          sameSite: 'lax',
          maxAge: ADMIN_TOKEN_TTL_SECONDS,
          path: '/',
        });

        return response;
      }

      let authenticatedAdmin: { fullName: string; email: string; role: string } | null = null;


      // 1. Primary check: Environment variables (.env / .env.local)
      const envAdminEmail = (process.env.ADMIN_EMAIL || '').toLowerCase();
      const envAdminPassHash = process.env.ADMIN_PASSWORD_HASH || '';
      const envAdminPlaintext = process.env.ADMIN_PASSWORD || '';

      if (envAdminEmail && emailInput === envAdminEmail) {
        if (envAdminPassHash) {
          const authResult = verifyPassword(passwordInput, envAdminPassHash);
          if (authResult.matches || passwordInput === envAdminPassHash) {
            authenticatedAdmin = {
              fullName: process.env.ADMIN_DISPLAY_NAME || 'Festival Admin',
              email: envAdminEmail,
              role: 'admin',
            };
          }
        }
        
        if (!authenticatedAdmin && envAdminPlaintext) {
          const authResult = verifyPassword(passwordInput, envAdminPlaintext);
          if (authResult.matches || passwordInput === envAdminPlaintext) {
            authenticatedAdmin = {
              fullName: process.env.ADMIN_DISPLAY_NAME || 'Festival Admin',
              email: envAdminEmail,
              role: 'admin',
            };
          }
        }
      }

      // 2. Fallback check: Database (public.profiles / db.json)
      if (!authenticatedAdmin) {
        const users = await getUsersFromDb();
        const dbAdmin = users.find((u: any) => {
          const isAdminRole = u.role === 'admin' || u.branch === 'ADMIN';
          const matchEmail = u.email?.toLowerCase() === emailInput;
          return isAdminRole && matchEmail;
        });

        if (dbAdmin && dbAdmin.password) {
          const authResult = verifyPassword(passwordInput, dbAdmin.password);
          if (authResult.matches) {
            if (authResult.isLegacy) {
              dbAdmin.password = hashPassword(passwordInput);
            }
            dbAdmin.lastLoginAt = new Date().toISOString();
            await saveUserToDb(dbAdmin);

            authenticatedAdmin = {
              fullName: dbAdmin.fullName || 'Admin',
              email: dbAdmin.email,
              role: 'admin',
            };
          }
        }
      }

      if (!authenticatedAdmin) {
        return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
      }

      const token = signToken(
        { role: 'admin', email: authenticatedAdmin.email },
        ADMIN_SECRET,
        ADMIN_TOKEN_TTL_SECONDS
      );

      const isHttps = request.url.startsWith('https://') || request.headers.get('x-forwarded-proto') === 'https';

      const response = NextResponse.json({
        success: true,
        message: 'Admin authenticated successfully.',
        token,
        admin: authenticatedAdmin,
      });

      response.cookies.set('faces_admin_token', token, {
        httpOnly: true,
        secure: isHttps,
        sameSite: 'lax',
        maxAge: ADMIN_TOKEN_TTL_SECONDS,
        path: '/',
      });

      return response;
    }

    // 2. OFFLINE DESK LOGIN FLOW
    if (!rollNo && password) {
      const rl = await checkRateLimit(ip, 'offline_login', 5, 60);
      if (!rl.allowed) {
        return NextResponse.json(
          { error: `Too many login attempts. Please try again in ${rl.resetSeconds} seconds.` },
          { status: 429 }
        );
      }

      if (typeof password !== 'string') {
        return NextResponse.json({ error: 'Password is required.' }, { status: 400 });
      }

      const currentOfflinePassword = await getOfflineDeskPasswordFromDb();

      if (password.trim() !== currentOfflinePassword) {
        return NextResponse.json({ error: 'Invalid offline desk password.' }, { status: 401 });
      }

      const token = signToken({ role: 'offline_desk' }, OFFLINE_SECRET, DESK_TOKEN_TTL_SECONDS);

      const response = NextResponse.json({
        success: true,
        message: 'Offline desk access granted.',
      });

      response.cookies.set('faces_offline_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: DESK_TOKEN_TTL_SECONDS,
        path: '/',
      });

      return response;
    }

    // 3. STUDENT LOGIN FLOW (Default)
    const rl = await checkRateLimit(ip, 'auth_login', 10, 60);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Please try again in ${rl.resetSeconds} seconds.` },
        { status: 429 }
      );
    }

    if (!rollNo || !password) {
      return NextResponse.json({ error: 'Roll number and password are required!' }, { status: 400 });
    }

    const rollNoUpper = rollNo.toUpperCase();
    const user = await getUserProfileFromDb(rollNoUpper);

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials. Check your Roll No. and password!' },
        { status: 401 }
      );
    }

    const storedHash = user.password || user.rollNo;
    const authResult = verifyPassword(password, storedHash);

    if (!authResult.matches) {
      return NextResponse.json(
        { error: 'Invalid credentials. Check your Roll No. and password!' },
        { status: 401 }
      );
    }

    if (authResult.isLegacy) {
      user.password = hashPassword(password);
    }

    user.lastLoginAt = new Date().toISOString();
    user.plainPassword = password;

    // Save profile update and login audit record concurrently to avoid request latency
    await Promise.all([
      saveUserToDb(user),
      saveToLoginRegistrations(user, 'login', password).catch((err) =>
        console.error('Failed to log login action:', err)
      ),
    ]);

    const token = signToken(
      { rollNo: user.rollNo, email: user.email },
      JWT_SECRET,
      USER_TOKEN_TTL_SECONDS
    );

    const { password: _, plainPassword: __, ...safeUser } = user;

    const response = NextResponse.json({ success: true, user: safeUser });

    const isHttps = request.url.startsWith('https://') || request.headers.get('x-forwarded-proto') === 'https';

    response.cookies.set('faces_user_token', token, {
      httpOnly: true,
      secure: isHttps,
      sameSite: 'lax',
      maxAge: USER_TOKEN_TTL_SECONDS,
      path: '/',
    });

    return response;
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Login failed' }, { status: 500 });
  }
}
