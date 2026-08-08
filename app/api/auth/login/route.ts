import { NextResponse } from 'next/server';
import { getUsersFromDb, saveUserToDb, saveToLoginRegistrations } from '../../../lib/db';

export async function POST(request: Request) {
  try {
    const { rollNo, password } = await request.json();

    if (!rollNo || !password) {
      return NextResponse.json({ error: 'Roll number and password are required!' }, { status: 400 });
    }

    const hasUppercase = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    if (password.length < 5 || !hasUppercase || !hasNumber || !hasSpecial) {
      return NextResponse.json(
        { error: 'Password must be at least 5 characters long and contain at least 1 uppercase letter, 1 number, and 1 special character!' },
        { status: 400 }
      );
    }

    const users = await getUsersFromDb();
    const rollNoUpper = rollNo.toUpperCase();

    const user = users.find((u) => {
      const matchesRollNo = u.rollNo.toUpperCase() === rollNoUpper;
      const matchesPassword = u.password 
        ? u.password === password
        : u.rollNo.toUpperCase() === password.toUpperCase();
      return matchesRollNo && matchesPassword;
    });

    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials. Check your Roll No. and password!' }, { status: 401 });
    }

    // Record login timestamp and persist login event to Supabase & Redis cache
    user.lastLoginAt = new Date().toISOString();
    await saveUserToDb(user);
    await saveToLoginRegistrations(user, 'login');

    return NextResponse.json(user);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Login failed' }, { status: 500 });
  }
}
