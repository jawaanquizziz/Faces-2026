import { NextResponse } from 'next/server';
import { readDb } from '../../../lib/db';

export async function GET() {
  try {
    const db = readDb();
    // Admin route returns full user session data including passwords
    return NextResponse.json(db.users);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch registered users' }, { status: 500 });
  }
}
