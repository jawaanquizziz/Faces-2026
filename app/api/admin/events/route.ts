import { NextResponse } from 'next/server';
import { getEventsFromDb, getUsersFromDb, getTeamsFromDb, saveEventToDb, deleteEventFromDb } from '../../../lib/db';
import { EventItem } from '../../../lib/mockDb';
import { verifyAdminAuth } from '../../../lib/auth';

// GET: Fetch all events, users, and teams for admin control panel & participant pages
export async function GET(request: Request) {
  try {
    verifyAdminAuth(request);
    const [events, users, teams] = await Promise.all([
      getEventsFromDb(),
      getUsersFromDb(),
      getTeamsFromDb()
    ]);
    // Sanitize user passwords before sending
    const safeUsers = users.map(({ password, ...u }) => u);
    return NextResponse.json({ events, users: safeUsers, teams });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to fetch admin events data' }, { status: 500 });
  }
}

// POST: Create a new event
export async function POST(request: Request) {
  try {
    verifyAdminAuth(request);
    const body = await request.json();
    const { 
      title, 
      category, 
      club,
      day, 
      type, 
      date, 
      time, 
      venue, 
      coordinators, 
      maxParticipants, 
      description, 
      rules,
      whatsappLink
    } = body;

    if (!title || !category || !day || !type || !venue || !time) {
      return NextResponse.json({ error: 'Missing required event fields.' }, { status: 400 });
    }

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
      price: body.price !== undefined ? Number(body.price) : 150,
      isLocked: body.isLocked !== undefined ? Boolean(body.isLocked) : false,
      isVisible: body.isVisible !== undefined ? Boolean(body.isVisible) : true,
      maxTeamSize: body.maxTeamSize !== undefined ? Number(body.maxTeamSize) : (type === 'duo' ? 2 : type === 'team' ? 5 : 1),
      maxSubstitutes: body.maxSubstitutes !== undefined ? Number(body.maxSubstitutes) : 0,
      timeSlots: body.timeSlots || [],
      club: club || 'Council',
      whatsappLink: whatsappLink || ''
    };

    await saveEventToDb(newEvent);
    return NextResponse.json(newEvent, { status: 201 });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to create event' }, { status: 500 });
  }
}

// PUT: Edit an existing event
export async function PUT(request: Request) {
  try {
    verifyAdminAuth(request);
    const body = await request.json();
    const { id, ...updatedFields } = body;

    if (!id) {
      return NextResponse.json({ error: 'Event ID is required for editing.' }, { status: 400 });
    }

    const events = await getEventsFromDb();
    const existing = events.find(e => e.id === id);

    if (!existing) {
      return NextResponse.json({ error: 'Event not found.' }, { status: 404 });
    }

    const updatedEvent: EventItem = {
      ...existing,
      ...updatedFields,
      day: updatedFields.day ? Number(updatedFields.day) : existing.day,
      maxParticipants: updatedFields.maxParticipants ? Number(updatedFields.maxParticipants) : existing.maxParticipants,
      coordinators: Array.isArray(updatedFields.coordinators) ? updatedFields.coordinators : existing.coordinators,
      rules: Array.isArray(updatedFields.rules) ? updatedFields.rules : existing.rules,
      price: updatedFields.price !== undefined ? Number(updatedFields.price) : (existing.price ?? 150),
      isLocked: updatedFields.isLocked !== undefined ? Boolean(updatedFields.isLocked) : (existing.isLocked ?? false),
      isVisible: updatedFields.isVisible !== undefined ? Boolean(updatedFields.isVisible) : (existing.isVisible ?? true),
      timeSlots: updatedFields.timeSlots !== undefined ? updatedFields.timeSlots : (existing.timeSlots || []),
      club: updatedFields.club !== undefined ? updatedFields.club : (existing.club || 'Council')
    };

    await saveEventToDb(updatedEvent);
    return NextResponse.json(updatedEvent);
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to edit event' }, { status: 500 });
  }
}

// DELETE: Delete an event
export async function DELETE(request: Request) {
  try {
    verifyAdminAuth(request);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Event ID is required for deletion.' }, { status: 400 });
    }

    await deleteEventFromDb(id);
    return NextResponse.json({ success: true, message: 'Event deleted successfully.' });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to delete event' }, { status: 500 });
  }
}
