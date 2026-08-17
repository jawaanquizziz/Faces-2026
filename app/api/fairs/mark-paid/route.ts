import { NextResponse } from 'next/server';
import { getUsersFromDb, getEventsFromDb, saveUserToDb, saveToLoginRegistrations, sanitizeInput } from '../../../lib/db';
import { verifyFairsAuth } from '../../../lib/auth';

export async function POST(request: Request) {
  try {
    verifyFairsAuth(request);

    const body = await request.json();
    const { rollNo, eventId = 'rush-mania-day1', count = 1 } = body;
    const sanitizedRollNo = sanitizeInput(rollNo || '');

    if (!sanitizedRollNo) {
      return NextResponse.json({ error: 'Roll number is required.' }, { status: 400 });
    }

    const [users, events] = await Promise.all([getUsersFromDb(), getEventsFromDb()]);
    const rollNoUpper = sanitizedRollNo.toUpperCase();
    const user = users.find((u) => u.rollNo?.toUpperCase() === rollNoUpper);

    if (!user) {
      return NextResponse.json({ error: 'Student profile not found. Verify their roll number.' }, { status: 404 });
    }

    // Find or locate Rush Mania event
    let ev = events.find((e) => e.id === eventId);
    if (!ev) {
      ev = events.find((e) => e.title?.toLowerCase().includes('rush mania'));
    }

    const targetEventId = ev ? ev.id : eventId;

    if (!user.registeredEvents) {
      user.registeredEvents = [];
    }

    if (!user.registeredEvents.includes(targetEventId)) {
      user.registeredEvents.push(targetEventId);
    }

    if (!user.registrationDetails) {
      user.registrationDetails = {};
    }

    const existingDetail = user.registrationDetails[targetEventId] || {};
    const currentPlays = existingDetail.gamePlays || (existingDetail.paymentStatus === 'paid' ? 1 : 0);
    const newPlays = currentPlays + Math.max(1, Number(count) || 1);

    user.registrationDetails[targetEventId] = {
      ...existingDetail,
      phoneNo: user.phoneNo || existingDetail.phoneNo || '',
      paymentStatus: 'paid',
      paymentMethod: 'offline_desk',
      paidAt: new Date().toISOString(),
      gamePlays: newPlays,
      winningPoints: existingDetail.winningPoints || 0,
    };

    await saveUserToDb(user);

    // Audit record
    await saveToLoginRegistrations({
      fullName: user.fullName,
      rollNo: user.rollNo,
      branch: user.branch || 'N/A',
      email: user.email,
      password: '[RUSH_MANIA_TICKET_PURCHASE]',
      phoneNo: user.phoneNo || '',
      actionType: 'rush_mania_ticket_issued',
      registeredEvents: [],
    });


    return NextResponse.json({
      success: true,
      message: `Successfully issued ${count} Rush Mania game pass(es) for ${user.fullName}.`,
      gamePlays: newPlays,
      eventId: targetEventId,
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_FAIRS') {
      return NextResponse.json({ error: 'Unauthorized: Fairs desk or admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to process ticket.' }, { status: 500 });
  }
}
