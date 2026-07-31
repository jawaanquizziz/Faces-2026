import { NextResponse } from 'next/server';
import { readDb, writeDb } from '../../../lib/db';
import { UserSession } from '../../../lib/mockDb';

export async function POST(request: Request) {
  try {
    const { fullName, rollNo, branch, email, password, phoneNo } = await request.json();

    if (!fullName || !rollNo || !branch || !email || !password) {
      return NextResponse.json({ error: 'All fields are required!' }, { status: 400 });
    }

    const db = readDb();
    const emailLower = email.toLowerCase();
    const rollUpper = rollNo.toUpperCase();

    // Check for duplicates
    const duplicate = db.users.some(
      (u) => u.email.toLowerCase() === emailLower || u.rollNo.toUpperCase() === rollUpper
    );

    if (duplicate) {
      const existingIndex = db.users.findIndex(
        (u) => u.email.toLowerCase() === emailLower && u.rollNo.toUpperCase() === rollUpper
      );

      if (existingIndex > -1) {
        const existing = db.users[existingIndex];
        if (!existing.password) {
          existing.password = password;
          db.users[existingIndex] = existing;
          writeDb(db);
        }
        return NextResponse.json(existing);
      }
      return NextResponse.json({ error: 'A student with this Email or Roll Number is already registered!' }, { status: 400 });
    }

    const newUser: UserSession = {
      fullName,
      rollNo: rollUpper,
      branch,
      email: emailLower,
      password,
      phoneNo,
      registeredEvents: [],
      registrationDetails: {}
    };

    db.users.push(newUser);
    writeDb(db);

    return NextResponse.json(newUser);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Registration failed' }, { status: 500 });
  }
}
