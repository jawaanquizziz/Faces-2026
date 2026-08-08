import { NextResponse } from 'next/server';
import { getUsersFromDb, saveUserToDb, deleteUserFromDb } from '../../../lib/db';

export async function GET() {
  try {
    const users = await getUsersFromDb();
    return NextResponse.json(users);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch registered users' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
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
      password: password ?? existingUser.password
    };

    await saveUserToDb(updatedUser);
    return NextResponse.json({ message: 'Student details updated successfully', user: updatedUser });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update student profile' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({ error: 'Student email is required for deletion.' }, { status: 400 });
    }

    await deleteUserFromDb(email);
    return NextResponse.json({ success: true, message: 'Student account deleted successfully from database.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to delete student account' }, { status: 500 });
  }
}
