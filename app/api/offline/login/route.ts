import { NextResponse } from 'next/server';
import { getOfflineDeskPasswordFromDb } from '../../../lib/db';
import { signToken, OFFLINE_SECRET, DESK_TOKEN_TTL_SECONDS } from '../../../lib/auth';
import { checkRateLimit, getClientIp } from '../../../lib/rateLimit';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = await checkRateLimit(ip, 'offline_login', 5, 60);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Please try again in ${rl.resetSeconds} seconds.` },
        { status: 429 }
      );
    }

    const { password } = await request.json();

    if (!password || typeof password !== 'string') {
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
      // NOTE: token intentionally omitted from body — set as HttpOnly cookie below.
    });

    response.cookies.set('faces_offline_token', token, {
      httpOnly: true,
      secure:   process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge:   DESK_TOKEN_TTL_SECONDS,
      path:     '/',
    });

    return response;
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Login failed.' }, { status: 500 });
  }
}
