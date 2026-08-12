import { NextResponse } from 'next/server';
import { getUsersFromDb, getTeamsFromDb, saveUserToDb, saveTeamToDb } from '../../../lib/db';

export async function POST(request: Request) {
  try {
    const { rollNo, eventId, method, razorpayPaymentId } = await request.json();

    if (!rollNo || !eventId || !method) {
      return NextResponse.json(
        { error: 'rollNo, eventId, and method are required.' },
        { status: 400 },
      );
    }

    if (!['offline', 'online'].includes(method)) {
      return NextResponse.json({ error: 'method must be "offline" or "online".' }, { status: 400 });
    }

    const [users, teams] = await Promise.all([getUsersFromDb(), getTeamsFromDb()]);
    const rollNoUpper = rollNo.trim().toUpperCase();
    const user = users.find((u) => u.rollNo?.toUpperCase() === rollNoUpper);

    if (!user) {
      return NextResponse.json({ error: 'Student not found.' }, { status: 404 });
    }

    if (!user.registeredEvents?.includes(eventId)) {
      return NextResponse.json(
        { error: 'Student is not registered for this event.' },
        { status: 400 },
      );
    }

    const now = new Date().toISOString();

    // Update main user registration details
    if (!user.registrationDetails) user.registrationDetails = {};
    if (!user.registrationDetails[eventId]) {
      user.registrationDetails[eventId] = { phoneNo: user.phoneNo || '' };
    }

    (user.registrationDetails[eventId] as any).paymentStatus = 'paid';
    (user.registrationDetails[eventId] as any).paymentMethod = method;
    if (razorpayPaymentId) {
      (user.registrationDetails[eventId] as any).razorpayPaymentId = razorpayPaymentId;
    }
    (user.registrationDetails[eventId] as any).paidAt = now;

    await saveUserToDb(user);

    // If this is a team event, update the Team record & all team members as well
    const teamCode = (user.registrationDetails[eventId] as any)?.teamCode;
    if (teamCode) {
      const teamObj = teams.find((t: any) => t.teamCode === teamCode && t.eventId === eventId);
      if (teamObj) {
        teamObj.paymentStatus = 'paid';
        await saveTeamToDb(teamObj);
      }

      // Mark all teammates registered with this teamCode as paid
      for (const u of users) {
        if (u.rollNo?.toUpperCase() !== rollNoUpper && u.registrationDetails?.[eventId]?.teamCode === teamCode) {
          (u.registrationDetails[eventId] as any).paymentStatus = 'paid';
          (u.registrationDetails[eventId] as any).paymentMethod = method;
          if (razorpayPaymentId) {
            (u.registrationDetails[eventId] as any).razorpayPaymentId = razorpayPaymentId;
          }
          (u.registrationDetails[eventId] as any).paidAt = now;
          await saveUserToDb(u);
        }
      }
    }

    return NextResponse.json({ success: true, message: 'Payment status updated to paid.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to mark payment.' }, { status: 500 });
  }
}

