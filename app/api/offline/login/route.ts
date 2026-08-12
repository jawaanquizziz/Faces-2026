import { NextResponse } from 'next/server';
import { getOfflineDeskPasswordFromDb } from '../../../lib/db';

export async function POST(request: Request) {
  try {
    const { password } = await request.json();

    if (!password || typeof password !== 'string') {
      return NextResponse.json({ error: 'Password is required.' }, { status: 400 });
    }

    const currentOfflinePassword = await getOfflineDeskPasswordFromDb();

    if (password.trim() !== currentOfflinePassword) {
      return NextResponse.json({ error: 'Invalid offline desk password.' }, { status: 401 });
    }

    return NextResponse.json({ success: true, message: 'Offline desk access granted.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Login failed.' }, { status: 500 });
  }
}

