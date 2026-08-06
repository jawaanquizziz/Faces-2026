import { NextResponse } from 'next/server';
import { getUsersFromDb } from '../../../lib/db';

export async function GET() {
  try {
    const users = await getUsersFromDb();
    return NextResponse.json(users);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch registered users' }, { status: 500 });
  }
}
