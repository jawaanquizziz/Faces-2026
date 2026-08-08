import { NextResponse } from 'next/server';
import { getUsersFromDb, saveUserToDb, saveToLoginRegistrations } from '../../../lib/db';
import { UserSession } from '../../../lib/mockDb';
import { sendWelcomeEmail } from '../../../lib/email';

export async function POST(request: Request) {
  try {
    const { fullName, rollNo, branch, email, password, phoneNo } = await request.json();

    if (!fullName || !rollNo || !branch || !email || !password) {
      return NextResponse.json({ error: 'All fields are required!' }, { status: 400 });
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
    const emailLower = email.toLowerCase();
    const rollUpper = rollNo.toUpperCase();

    // Check for duplicates
    const existingUser = users.find(
      (u) => u.email.toLowerCase() === emailLower || u.rollNo.toUpperCase() === rollUpper
    );

    if (existingUser) {
      if (existingUser.email.toLowerCase() === emailLower && existingUser.rollNo.toUpperCase() === rollUpper) {
        if (!existingUser.password) {
          existingUser.password = password;
          await saveUserToDb(existingUser);
        }
        return NextResponse.json(existingUser);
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

    await saveUserToDb(newUser);
    await saveToLoginRegistrations(newUser, 'registration');

    // Trigger sending welcome credentials email
    sendWelcomeEmail({
      to: newUser.email,
      fullName: newUser.fullName,
      rollNo: newUser.rollNo,
      branch: newUser.branch,
      password: newUser.password || password
    }).catch(err => console.error('Failed sending welcome email in background:', err));

    return NextResponse.json(newUser);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Registration failed' }, { status: 500 });
  }
}
