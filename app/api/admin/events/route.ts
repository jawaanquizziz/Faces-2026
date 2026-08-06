import { NextResponse } from 'next/server';
import { readDb, writeDb } from '../../../lib/db';
import { EventItem } from '../../../lib/mockDb';
import { supabaseAdmin, isSupabaseConfigured } from '../../../lib/supabase/admin';

// POST: Create a new event
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      title, 
      category, 
      day, 
      type, 
      date, 
      time, 
      venue, 
      coordinators, 
      maxParticipants, 
      description, 
      rules 
    } = body;

    if (!title || !category || !day || !type || !venue || !time) {
      return NextResponse.json({ error: 'Missing required event fields.' }, { status: 400 });
    }

    const db = readDb();
    
    // Generate unique ID
    const newId = `${category[0]}-${title.toLowerCase().replace(/[^a-z0-9]/g, '')}-${Date.now().toString().slice(-4)}`;

    const newEvent: EventItem = {
      id: newId,
      title,
      category,
      day: Number(day),
      type,
      date: date || `Day ${day} - Aug ${18 + Number(day)}`,
      time,
      venue,
      coordinators: Array.isArray(coordinators) ? coordinators : [coordinators].filter(Boolean),
      maxParticipants: Number(maxParticipants) || 30,
      registeredCount: 0,
      description: description || '',
      rules: Array.isArray(rules) ? rules : (rules ? rules.split('\n').filter(Boolean) : []),
      price: body.price !== undefined ? Number(body.price) : 150
    };

    db.events.push(newEvent);
    writeDb(db);

    if (isSupabaseConfigured) {
      try {
        await supabaseAdmin.from('events').insert({
          id: newEvent.id,
          title: newEvent.title,
          category: newEvent.category,
          day: newEvent.day,
          type: newEvent.type,
          date: newEvent.date,
          time: newEvent.time,
          venue: newEvent.venue,
          coordinators: newEvent.coordinators,
          max_participants: newEvent.maxParticipants,
          registered_count: newEvent.registeredCount,
          description: newEvent.description,
          rules: newEvent.rules,
          price: newEvent.price
        });
      } catch (err) {
        console.error('Failed to sync new event to Supabase:', err);
      }
    }

    return NextResponse.json(newEvent, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to create event' }, { status: 500 });
  }
}

// PUT: Edit an existing event
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, ...updatedFields } = body;

    if (!id) {
      return NextResponse.json({ error: 'Event ID is required for editing.' }, { status: 400 });
    }

    const db = readDb();
    const eventIndex = db.events.findIndex(e => e.id === id);

    if (eventIndex === -1) {
      return NextResponse.json({ error: 'Event not found.' }, { status: 404 });
    }

    // Preserve existing registeredCount
    const existing = db.events[eventIndex];
    const updatedEvent: EventItem = {
      ...existing,
      ...updatedFields,
      day: updatedFields.day ? Number(updatedFields.day) : existing.day,
      maxParticipants: updatedFields.maxParticipants ? Number(updatedFields.maxParticipants) : existing.maxParticipants,
      coordinators: Array.isArray(updatedFields.coordinators) ? updatedFields.coordinators : existing.coordinators,
      rules: Array.isArray(updatedFields.rules) ? updatedFields.rules : existing.rules,
      price: updatedFields.price !== undefined ? Number(updatedFields.price) : (existing.price ?? 150)
    };

    db.events[eventIndex] = updatedEvent;
    writeDb(db);

    if (isSupabaseConfigured) {
      try {
        await supabaseAdmin.from('events').update({
          title: updatedEvent.title,
          category: updatedEvent.category,
          day: updatedEvent.day,
          type: updatedEvent.type,
          date: updatedEvent.date,
          time: updatedEvent.time,
          venue: updatedEvent.venue,
          coordinators: updatedEvent.coordinators,
          max_participants: updatedEvent.maxParticipants,
          registered_count: updatedEvent.registeredCount,
          description: updatedEvent.description,
          rules: updatedEvent.rules,
          price: updatedEvent.price
        }).eq('id', id);
      } catch (err) {
        console.error('Failed to sync updated event to Supabase:', err);
      }
    }

    return NextResponse.json(updatedEvent);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to edit event' }, { status: 500 });
  }
}

// DELETE: Delete an event
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Event ID is required for deletion.' }, { status: 400 });
    }

    const db = readDb();
    const initialCount = db.events.length;
    db.events = db.events.filter(e => e.id !== id);

    if (db.events.length === initialCount) {
      return NextResponse.json({ error: 'Event not found.' }, { status: 404 });
    }

    // Also remove from user registered events
    db.users = db.users.map(user => ({
      ...user,
      registeredEvents: user.registeredEvents.filter(eId => eId !== id)
    }));

    writeDb(db);

    if (isSupabaseConfigured) {
      try {
        await supabaseAdmin.from('events').delete().eq('id', id);
      } catch (err) {
        console.error('Failed to delete event from Supabase:', err);
      }
    }

    return NextResponse.json({ success: true, message: 'Event deleted successfully.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to delete event' }, { status: 500 });
  }
}
