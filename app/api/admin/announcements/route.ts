import { NextResponse } from 'next/server';
import { getAnnouncementsFromDb, saveAnnouncementToDb, deleteAnnouncementFromDb } from '../../../lib/db';
import { Announcement } from '../../../lib/mockDb';
import { verifyAdminAuth } from '../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const announcements = await getAnnouncementsFromDb();
    return NextResponse.json(announcements);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch announcements' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    verifyAdminAuth(request);
    const body = await request.json();
    const { title, type } = body;

    if (!title) {
      return NextResponse.json({ error: 'Announcement title/content is required.' }, { status: 400 });
    }

    const newAnnouncement: Announcement = {
      id: `ann-${Date.now()}`,
      title,
      time: 'Just now',
      type: type || 'info'
    };

    await saveAnnouncementToDb(newAnnouncement);
    return NextResponse.json(newAnnouncement, { status: 201 });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to post announcement' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    verifyAdminAuth(request);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Announcement ID required.' }, { status: 400 });
    }

    await deleteAnnouncementFromDb(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to delete announcement' }, { status: 500 });
  }
}
