import { NextResponse } from 'next/server';
import { readDb, writeDb, saveUserToDb } from '../../../lib/db';
import { supabaseAdmin, isSupabaseConfigured } from '../../../lib/supabase/admin';

export async function POST(request: Request) {
  try {
    const { eventId, email, detail } = await request.json();

    if (!eventId || !email) {
      return NextResponse.json({ error: 'Event ID and user Email are required!' }, { status: 400 });
    }

    const db = readDb();
    const emailLower = email.toLowerCase();

    const userIndex = db.users.findIndex((u) => u.email.toLowerCase() === emailLower);
    if (userIndex === -1) {
      return NextResponse.json({ error: 'User not found!' }, { status: 404 });
    }

    const eventIndex = db.events.findIndex((e) => e.id === eventId);
    if (eventIndex === -1) {
      return NextResponse.json({ error: 'Event not found!' }, { status: 404 });
    }

    const user = db.users[userIndex];
    const event = db.events[eventIndex];

    const registeredIndex = user.registeredEvents.indexOf(eventId);
    const isRegistering = registeredIndex === -1;

    if (!isRegistering) {
      // Unregister
      user.registeredEvents.splice(registeredIndex, 1);
      if (user.registrationDetails) {
        delete user.registrationDetails[eventId];
      }
      event.registeredCount = Math.max(0, event.registeredCount - 1);
    } else {
      // Register
      user.registeredEvents.push(eventId);
      if (!user.registrationDetails) {
        user.registrationDetails = {};
      }
      if (detail) {
        user.registrationDetails[eventId] = detail;
      } else {
        user.registrationDetails[eventId] = { phoneNo: user.phoneNo || '' };
      }
      event.registeredCount++;
    }

    // Save changes locally and in Supabase
    db.users[userIndex] = user;
    db.events[eventIndex] = event;
    writeDb(db);
    await saveUserToDb(user);

    if (isSupabaseConfigured) {
      try {
        if (isRegistering) {
          await supabaseAdmin.from('event_registrations').insert({
            user_email: user.email,
            roll_no: user.rollNo,
            event_id: eventId,
            phone_no: detail?.phoneNo || user.phoneNo || '',
            team_name: detail?.teamName || null,
            status: detail?.status || 'confirmed',
            teammates: detail?.teammates || []
          });
        } else {
          await supabaseAdmin.from('event_registrations')
            .delete()
            .eq('user_email', user.email)
            .eq('event_id', eventId);
        }

        await supabaseAdmin.from('events')
          .update({ registered_count: event.registeredCount })
          .eq('id', eventId);
      } catch (err) {
        console.error('Failed to sync event registration with Supabase:', err);
      }
    }

    return NextResponse.json(user);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Registration toggle failed' }, { status: 500 });
  }
}
