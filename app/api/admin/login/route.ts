import { NextResponse } from 'next/server';
import { getUsersFromDb, saveUserToDb } from '../../../lib/db';

export async function POST(request: Request) {
  try {
    const { passcode, email, password } = await request.json();

    const users = await getUsersFromDb();
    const adminInput = (passcode || password || '').trim();
    const emailInput = (email || '').trim().toLowerCase();

    // 1. First search for a user in the database with role = 'admin' or rollNo = 'ADMIN01' / email
    const dbAdmin = users.find((u: any) => {
      const isRoleAdmin = u.role === 'admin' || u.branch === 'ADMIN' || u.rollNo?.toUpperCase() === 'ADMIN01';
      const matchesEmail = emailInput ? u.email.toLowerCase() === emailInput : true;
      const matchesPass = u.password ? u.password === adminInput : false;
      return isRoleAdmin && matchesEmail && matchesPass;
    });

    if (dbAdmin) {
      dbAdmin.lastLoginAt = new Date().toISOString();
      await saveUserToDb(dbAdmin);
      return NextResponse.json({ 
        success: true, 
        message: 'Admin authenticated from database profile',
        admin: {
          fullName: dbAdmin.fullName,
          email: dbAdmin.email,
          role: 'admin'
        }
      });
    }

    // 2. Allow master admin passcode match and seed admin into database if missing
    if (adminInput === 'FACES2026ADMIN' || adminInput === 'admin123' || adminInput === 'FACES2026ADMIN!') {
      const existingAdmin = users.find(u => u.email === 'admin@faces2026.com');
      if (!existingAdmin) {
        await saveUserToDb({
          fullName: 'Festival Admin',
          rollNo: 'ADMIN01',
          branch: 'ADMIN',
          email: 'admin@faces2026.com',
          password: 'FACES2026ADMIN!',
          registeredEvents: [],
          registrationDetails: {},
          lastLoginAt: new Date().toISOString()
        });
      }
      return NextResponse.json({ 
        success: true, 
        message: 'Admin authenticated successfully',
        admin: {
          fullName: 'Festival Admin',
          email: 'admin@faces2026.com',
          role: 'admin'
        }
      });
    }

    return NextResponse.json({ error: 'Invalid admin passcode or credentials!' }, { status: 401 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Admin login failed' }, { status: 500 });
  }
}
