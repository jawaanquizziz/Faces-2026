import { NextResponse } from 'next/server';
import { readDb, writeDb } from '../../../lib/db';
import { Announcement } from '../../../lib/mockDb';

export async function GET() {
  try {
    const db = readDb();
    return NextResponse.json(db.announcements || []);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch announcements' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, type } = body;

    if (!title) {
      return NextResponse.json({ error: 'Announcement title/content is required.' }, { status: 400 });
    }

    const db = readDb();
    const newAnnouncement: Announcement = {
      id: `ann-${Date.now()}`,
      title,
      time: 'Just now',
      type: type || 'info'
    };

    if (!db.announcements) {
      db.announcements = [];
    }

    db.announcements.unshift(newAnnouncement);
    writeDb(db);

    return NextResponse.json(newAnnouncement, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to post announcement' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Announcement ID required.' }, { status: 400 });
    }

    const db = readDb();
    if (db.announcements) {
      db.announcements = db.announcements.filter(a => a.id !== id);
      writeDb(db);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to delete announcement' }, { status: 500 });
  }
}
