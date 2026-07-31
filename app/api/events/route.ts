import { NextResponse } from 'next/server';
import { readDb } from '../../lib/db';

export async function GET() {
  try {
    const db = readDb();
    return NextResponse.json(db.events);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch events' }, { status: 500 });
  }
}
