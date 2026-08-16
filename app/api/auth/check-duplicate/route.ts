import { NextResponse } from 'next/server';
import { getUsersFromDb } from '../../../lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rollNo = searchParams.get('rollNo')?.trim().toUpperCase() || '';
    const email = searchParams.get('email')?.trim().toLowerCase() || '';

    if (!rollNo && !email) {
      return NextResponse.json({ registered: false, preImported: false });
    }

    const users = await getUsersFromDb();

    // Check if user exists
    const match = users.find(
      (u) => 
        (rollNo && u.rollNo.toUpperCase() === rollNo) ||
        (email && u.email.toLowerCase() === email)
    );

    if (match) {
      // If the user has a password, they are fully registered
      if (match.password) {
        return NextResponse.json({ registered: true, preImported: false });
      }
      // If they don't have a password, they are pre-imported but not fully registered
      return NextResponse.json({ registered: false, preImported: true });
    }

    return NextResponse.json({ registered: false, preImported: false });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Verification failed' }, { status: 500 });
  }
}
