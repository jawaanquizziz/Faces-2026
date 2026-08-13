import { NextResponse } from 'next/server';
import { getUsersFromDb, saveUserToDb } from '../../../lib/db';
import { signToken, ADMIN_SECRET, verifyPassword, hashPassword } from '../../../lib/auth';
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

    const { passcode, email, password } = await request.json();

    const users = await getUsersFromDb();
    const adminInput = (passcode || password || '').trim();
    const emailInput = (email || '').trim().toLowerCase();

    // 1. Search for a user in the database with role = 'admin' or branch = 'ADMIN' / rollNo = 'ADMIN01'
    const dbAdmin = users.find((u: any) => {
      const isRoleAdmin = u.role === 'admin' || u.branch === 'ADMIN' || u.rollNo?.toUpperCase() === 'ADMIN01';
      const matchesEmail = emailInput ? u.email.toLowerCase() === emailInput : true;
      let matchesPass = false;
      if (u.password) {
        const authRes = verifyPassword(adminInput, u.password);
        matchesPass = authRes.matches;
      }
      return isRoleAdmin && matchesEmail && matchesPass;
    });

    let authenticatedAdmin = null;

    if (dbAdmin) {
      dbAdmin.lastLoginAt = new Date().toISOString();
      await saveUserToDb(dbAdmin);
      authenticatedAdmin = {
        fullName: dbAdmin.fullName,
        email: dbAdmin.email,
        role: 'admin'
      };
    }

    // 2. Allow master admin passcode match (excluding weak default 'admin123')
    if (!authenticatedAdmin && (adminInput === 'FACES2026ADMIN' || adminInput === 'FACES2026ADMIN!')) {
      const existingAdmin = users.find(u => u.email === 'admin@faces2026.com');
      if (!existingAdmin) {
        await saveUserToDb({
          fullName: 'Festival Admin',
          rollNo: 'ADMIN01',
          branch: 'ADMIN',
          email: 'admin@faces2026.com',
          password: hashPassword('FACES2026ADMIN!'),
          registeredEvents: [],
          registrationDetails: {},
          lastLoginAt: new Date().toISOString()
        });
      }
      authenticatedAdmin = {
        fullName: 'Festival Admin',
        email: 'admin@faces2026.com',
        role: 'admin'
      };
    }

    if (!authenticatedAdmin) {
      return NextResponse.json({ error: 'Invalid admin passcode or credentials!' }, { status: 401 });
    }

    // Issue signed JWT token
    const token = signToken({ role: 'admin', email: authenticatedAdmin.email }, ADMIN_SECRET);

    const response = NextResponse.json({
      success: true,
      message: 'Admin authenticated successfully',
      admin: authenticatedAdmin,
      token
    });

    response.cookies.set('faces_admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7 // 7 days
    });

    return response;
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Admin login failed' }, { status: 500 });
  }
}
