import { NextResponse } from 'next/server';
import { getUsersFromDb, saveUserToDb, logAuditActivity } from '../../../../lib/db';
import { verifyAdminAuth, hashPassword } from '../../../../lib/auth';
import { sendWelcomeEmail } from '../../../../lib/email';

export async function POST(request: Request) {
  try {
    const adminPayload = verifyAdminAuth(request);

    const { rollNo, email, newPassword, sendEmail } = await request.json();

    if ((!rollNo && !email) || !newPassword) {
      return NextResponse.json(
        { error: 'Student Roll Number / Email and newPassword are required.' },
        { status: 400 }
      );
    }

    const hasUppercase = /[A-Z]/.test(newPassword);
    const hasNumber = /[0-9]/.test(newPassword);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
    if (newPassword.length < 5 || !hasUppercase || !hasNumber || !hasSpecial) {
      return NextResponse.json(
        { error: 'Password must be at least 5 characters long and contain at least 1 uppercase letter, 1 number, and 1 special character!' },
        { status: 400 }
      );
    }

    const users = await getUsersFromDb();
    const targetRoll = (rollNo || '').trim().toUpperCase();
    const targetEmail = (email || '').trim().toLowerCase();

    const user = users.find(
      (u) =>
        (targetRoll && u.rollNo?.toUpperCase() === targetRoll) ||
        (targetEmail && u.email?.toLowerCase() === targetEmail)
    );

    if (!user) {
      return NextResponse.json({ error: 'Student profile not found in database.' }, { status: 404 });
    }

    const rawNewPassword = newPassword.trim();
    user.password = hashPassword(rawNewPassword);
    await saveUserToDb(user);

    logAuditActivity({
      action: 'admin_password_reset',
      category: 'admin',
      actor: adminPayload.email || 'Admin',
      details: `Password reset by admin for student ${user.fullName} (${user.rollNo})`,
    }).catch(() => {});

    if (sendEmail !== false) {
      sendWelcomeEmail({
        to: user.email,
        fullName: user.fullName,
        rollNo: user.rollNo,
        branch: user.branch,
        password: rawNewPassword,
      }).catch((err) => console.error('Failed to send reset email:', err));
    }

    return NextResponse.json({
      success: true,
      message: `Password for ${user.fullName} (${user.rollNo}) updated successfully!`,
      updatedUser: {
        fullName: user.fullName,
        rollNo: user.rollNo,
        email: user.email,
      },
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin privileges required.' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to reset student password.' }, { status: 500 });
  }
}
