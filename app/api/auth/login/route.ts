import { NextResponse } from 'next/server';
import { getUsersFromDb } from '../../../lib/db';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required!' }, { status: 400 });
    }

    const users = await getUsersFromDb();
    const emailLower = email.toLowerCase();

    const user = users.find((u) => {
      const matchesEmail = u.email.toLowerCase() === emailLower;
      const matchesPassword = u.password 
        ? u.password === password
        : u.rollNo.toUpperCase() === password.toUpperCase();
      return matchesEmail && matchesPassword;
    });

    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials. Check your email and password!' }, { status: 401 });
    }

    return NextResponse.json(user);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Login failed' }, { status: 500 });
  }
}
