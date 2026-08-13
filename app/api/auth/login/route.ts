import { NextResponse } from 'next/server';
import { getUsersFromDb, saveUserToDb, saveToLoginRegistrations } from '../../../lib/db';
import { verifyPassword, hashPassword } from '../../../lib/auth';
import { checkRateLimit, getClientIp } from '../../../lib/rateLimit';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = await checkRateLimit(ip, 'auth_login', 10, 60);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Please try again in ${rl.resetSeconds} seconds.` },
        { status: 429 }
      );
    }

    const { rollNo, password } = await request.json();

    if (!rollNo || !password) {
      return NextResponse.json({ error: 'Roll number and password are required!' }, { status: 400 });
    }

    const users = await getUsersFromDb();
    const rollNoUpper = rollNo.toUpperCase();

    const user = users.find((u) => u.rollNo?.toUpperCase() === rollNoUpper);

    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials. Check your Roll No. and password!' }, { status: 401 });
    }

    const storedHash = user.password || user.rollNo;
    const authResult = verifyPassword(password, storedHash);

    if (!authResult.matches) {
      return NextResponse.json({ error: 'Invalid credentials. Check your Roll No. and password!' }, { status: 401 });
    }

    // Auto-rehash legacy plaintext password to secure scrypt hash
    if (authResult.isLegacy) {
      user.password = hashPassword(password);
    }

    // Record login timestamp and persist login event to Supabase & Redis cache
    user.lastLoginAt = new Date().toISOString();
    await saveUserToDb(user);
    await saveToLoginRegistrations(user, 'login');

    const { password: _, ...safeUser } = user;
    return NextResponse.json(safeUser);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Login failed' }, { status: 500 });
  }
}
