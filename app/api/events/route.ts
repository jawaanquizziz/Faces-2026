import { NextResponse } from 'next/server';
import { getEventsFromDb } from '../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const events = await getEventsFromDb();
    return NextResponse.json(events);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch events' }, { status: 500 });
  }
}
