import { NextResponse } from 'next/server';
import { readDb, writeDb } from '../../../lib/db';
import { Announcement } from '../../../lib/mockDb';
import { supabaseAdmin, isSupabaseConfigured } from '../../../lib/supabase/admin';

export async function GET() {
  try {
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabaseAdmin.from('announcements').select('*').order('created_at', { ascending: false });
        if (!error && data && data.length > 0) {
          return NextResponse.json(data.map((a: any) => ({
            id: a.id,
            title: a.title,
            time: a.date || 'Recently',
            type: a.priority === 'high' ? 'urgent' : (a.priority === 'medium' ? 'event' : 'info')
          })));
        }
      } catch (err) {
        console.warn('Supabase announcements query failed, falling back to local DB:', err);
      }
    }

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

    if (isSupabaseConfigured) {
      try {
        await supabaseAdmin.from('announcements').insert({
          id: newAnnouncement.id,
          title: newAnnouncement.title,
          content: newAnnouncement.title,
          date: 'Just now',
          priority: type === 'urgent' ? 'high' : (type === 'event' ? 'medium' : 'low'),
          category: type || 'general'
        });
      } catch (err) {
        console.error('Failed to sync announcement to Supabase:', err);
      }
    }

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

    if (isSupabaseConfigured) {
      try {
        await supabaseAdmin.from('announcements').delete().eq('id', id);
      } catch (err) {
        console.error('Failed to delete announcement from Supabase:', err);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to delete announcement' }, { status: 500 });
  }
}
