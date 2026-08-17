import { NextResponse } from 'next/server';
import { getUsersFromDb, getUserByEmailOrRollNo, saveUserToDb, saveToLoginRegistrations } from '../../../lib/db';
import { UserSession } from '../../../lib/mockDb';
import { sendWelcomeEmail } from '../../../lib/email';
import { hashPassword, signToken, JWT_SECRET, USER_TOKEN_TTL_SECONDS } from '../../../lib/auth';
import { checkRateLimit, getClientIp } from '../../../lib/rateLimit';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = await checkRateLimit(ip, 'auth_register', 5, 60);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many registration attempts. Please try again in ${rl.resetSeconds} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { fullName, rollNo, branch, email, password, phoneNo } = body || {};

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

    const emailLower = email.toLowerCase();
    const rollUpper = rollNo.toUpperCase();

    // Check for duplicates in a highly optimized way
    const existingUser = await getUserByEmailOrRollNo(emailLower, rollUpper);

    if (existingUser) {
      if (existingUser.email.toLowerCase() === emailLower && existingUser.rollNo.toUpperCase() === rollUpper) {
        if (!existingUser.password) {
          existingUser.password = hashPassword(password);
          existingUser.plainPassword = password;
          await saveUserToDb(existingUser);
          await saveToLoginRegistrations(existingUser, 'registration', password);

          // Send welcome credentials email IMMEDIATELY (await — must arrive before response)
          try {
            await sendWelcomeEmail({
              to: existingUser.email,
              fullName: existingUser.fullName,
              rollNo: existingUser.rollNo,
              branch: existingUser.branch,
              password: password
            });
          } catch (emailErr) {
            console.error('[Register] Welcome email for pre-imported user failed:', emailErr);
          }
        }
        const { password: _, plainPassword: __, ...safeExisting } = existingUser;
        return NextResponse.json(safeExisting);
      }
      return NextResponse.json({ error: 'A student with this Email or Roll Number is already registered!' }, { status: 400 });
    }

    const hashedPassword = hashPassword(password);

    const newUser: UserSession = {
      fullName,
      rollNo: rollUpper,
      branch,
      email: emailLower,
      password: hashedPassword,
      plainPassword: password,
      phoneNo,
      registeredEvents: [],
      registrationDetails: {}
    };

    await saveUserToDb(newUser);
    await saveToLoginRegistrations(newUser, 'registration', password);

    // Send welcome credentials email IMMEDIATELY (await — must arrive before response)
    try {
      const emailSent = await sendWelcomeEmail({
        to: newUser.email,
        fullName: newUser.fullName,
        rollNo: newUser.rollNo,
        branch: newUser.branch,
        password: password
      });
      if (!emailSent) {
        console.warn(`[Register] ⚠️ Welcome email could not be delivered to ${newUser.email}. Please verify SMTP settings.`);
      }
    } catch (emailErr) {
      console.error('[Register] Welcome email failed:', emailErr);
    }

    const token = signToken(
      { rollNo: newUser.rollNo, email: newUser.email },
      JWT_SECRET,
      USER_TOKEN_TTL_SECONDS
    );

    const { password: _, plainPassword: __, ...safeUser } = newUser;
    const response = NextResponse.json(safeUser);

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
    return NextResponse.json({ error: error.message || 'Registration failed' }, { status: 500 });
  }
}
