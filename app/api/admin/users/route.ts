import { NextResponse } from 'next/server';
import { getUsersFromDb, saveUserToDb, deleteUserFromDb } from '../../../lib/db';
import { verifyAdminAuth, hashPassword } from '../../../lib/auth';

export async function GET(request: Request) {
  try {
    verifyAdminAuth(request);
    const users = await getUsersFromDb();
    const safeUsers = users.map(({ password, ...u }) => u);
    return NextResponse.json(safeUsers);
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to fetch registered users' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    verifyAdminAuth(request);
    const body = await request.json();
    const { email, fullName, rollNo, branch, phoneNo, password } = body;

    if (!email) {
      return NextResponse.json({ error: 'Student email is required for update' }, { status: 400 });
    }

    const users = await getUsersFromDb();
    const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!existingUser) {
      return NextResponse.json({ error: 'Student user not found' }, { status: 404 });
    }

    const updatedUser = {
      ...existingUser,
      fullName: fullName ?? existingUser.fullName,
      rollNo: rollNo ?? existingUser.rollNo,
      branch: branch ?? existingUser.branch,
      phoneNo: phoneNo ?? existingUser.phoneNo,
      password: password ? hashPassword(password) : existingUser.password,
      plainPassword: password ? password : existingUser.plainPassword
    };

    await saveUserToDb(updatedUser);
    const { password: _, plainPassword: __, ...safeUser } = updatedUser;
    return NextResponse.json({ message: 'Student details updated successfully', user: safeUser });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to update student profile' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    verifyAdminAuth(request);
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');
    const rollNo = searchParams.get('rollNo');

    if (!email && !rollNo) {
      return NextResponse.json({ error: 'Student email or roll number is required for deletion.' }, { status: 400 });
    }

    await deleteUserFromDb(email || '', rollNo || undefined);
    return NextResponse.json({ success: true, message: 'Student account deleted successfully from database.' });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to delete student account' }, { status: 500 });
  }
}
