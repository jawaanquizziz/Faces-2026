import { NextResponse } from 'next/server';
import { getOfflineDeskPasswordFromDb, setOfflineDeskPasswordInDb } from '../../../lib/db';
import { verifyAdminAuth } from '../../../lib/auth';

export async function GET(request: Request) {
  try {
    verifyAdminAuth(request);
    const offlinePassword = await getOfflineDeskPasswordFromDb();
    return NextResponse.json({ offlinePassword });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }
    return NextResponse.json(
      { error: error.message || 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    verifyAdminAuth(request);
    const body = await request.json();
    const { offlinePassword } = body;

    if (!offlinePassword || typeof offlinePassword !== 'string' || !offlinePassword.trim()) {
      return NextResponse.json(
        { error: 'Offline desk password cannot be empty.' },
        { status: 400 }
      );
    }

    const trimmedPassword = offlinePassword.trim();
    await setOfflineDeskPasswordInDb(trimmedPassword);

    return NextResponse.json({
      success: true,
      message: 'Offline desk password updated successfully.',
      offlinePassword: trimmedPassword,
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }
    return NextResponse.json(
      { error: error.message || 'Failed to update settings' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  return POST(request);
}
