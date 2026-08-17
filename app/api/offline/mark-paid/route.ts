import { NextResponse } from 'next/server';
import { getUsersFromDb, getTeamsFromDb, saveUserToDb, saveTeamToDb, updateEventPaymentInSupabase, sanitizeInput, getEventsFromDb } from '../../../lib/db';
import { verifyOfflineDeskAuth } from '../../../lib/auth';
import { sendRegisteredEventsEmail } from '../../../lib/email';

export async function POST(request: Request) {
  try {
    // Only offline desk operators or admins can mark payments
    verifyOfflineDeskAuth(request);

    const { rollNo, eventId, method, razorpayPaymentId } = await request.json();
    const sanitizedRollNo  = sanitizeInput(rollNo  || '');
    const sanitizedEventId = sanitizeInput(eventId || '');

    if (!rollNo || !eventId || !method) {
      return NextResponse.json({ error: 'rollNo, eventId, and method are required.' }, { status: 400 });
    }

    if (!['offline', 'online'].includes(method)) {
      return NextResponse.json({ error: 'method must be "offline" or "online".' }, { status: 400 });
    }

    const [users, teams] = await Promise.all([getUsersFromDb(), getTeamsFromDb()]);
    const rollNoUpper = sanitizedRollNo.toUpperCase();
    const user = users.find((u) => u.rollNo?.toUpperCase() === rollNoUpper);

    if (!user) {
      return NextResponse.json({ error: 'Student not found.' }, { status: 404 });
    }

    if (!user.registeredEvents?.includes(sanitizedEventId)) {
      return NextResponse.json(
        { error: 'Student is not registered for this event.' },
        { status: 400 },
      );
    }

    const now = new Date().toISOString();

    // Update main user registration details
    if (!user.registrationDetails) user.registrationDetails = {};
    if (!user.registrationDetails[sanitizedEventId]) {
      user.registrationDetails[sanitizedEventId] = { phoneNo: user.phoneNo || '' };
    }

    (user.registrationDetails[sanitizedEventId] as any).paymentStatus  = 'paid';
    (user.registrationDetails[sanitizedEventId] as any).paymentMethod  = method;
    if (razorpayPaymentId) {
      (user.registrationDetails[sanitizedEventId] as any).razorpayPaymentId = razorpayPaymentId;
    }
    (user.registrationDetails[sanitizedEventId] as any).paidAt = now;

    await saveUserToDb(user);

    // If this is a team event, update the Team record & all team members as well
    const teamCode = (user.registrationDetails[sanitizedEventId] as any)?.teamCode;
    if (teamCode) {
      const teamObj = teams.find((t: any) => t.teamCode === teamCode && t.eventId === sanitizedEventId);
      if (teamObj) {
        teamObj.paymentStatus = 'paid';
        await saveTeamToDb(teamObj);
      }

      // Mark all teammates registered with this teamCode as paid
      for (const u of users) {
        if (
          u.rollNo?.toUpperCase() !== rollNoUpper &&
          u.registrationDetails?.[sanitizedEventId]?.teamCode === teamCode
        ) {
          if (!u.registrationDetails) u.registrationDetails = {};
          if (!u.registrationDetails[sanitizedEventId]) {
            u.registrationDetails[sanitizedEventId] = { phoneNo: u.phoneNo || '' };
          }
          (u.registrationDetails[sanitizedEventId] as any).paymentStatus  = 'paid';
          (u.registrationDetails[sanitizedEventId] as any).paymentMethod  = method;
          if (razorpayPaymentId) {
            (u.registrationDetails[sanitizedEventId] as any).razorpayPaymentId = razorpayPaymentId;
          }
          (u.registrationDetails[sanitizedEventId] as any).paidAt = now;
          await saveUserToDb(u);
        }
      }
    }

    // Sync payment status to Supabase (if configured)
    if (razorpayPaymentId) {
      let attempts = 0;
      const maxAttempts = 2;
      while (attempts < maxAttempts) {
        try {
          await updateEventPaymentInSupabase({
            eventId: sanitizedEventId,
            rollNo:  sanitizedRollNo,
            razorpayPaymentId,
            status:  'paid',
          });
          break;
        } catch (err) {
          attempts++;
          if (attempts >= maxAttempts) {
            console.error('Failed to sync payment after retries:', err);
          }
        }
      }
    }

    // Automatically send registered events status summary email to user and all team members
    try {
      const allEvents = await getEventsFromDb();
      const activeTeamCode = (user.registrationDetails?.[sanitizedEventId] as any)?.teamCode;
      let recipientUsers = [user];

      if (activeTeamCode) {
        const latestUsers = await getUsersFromDb();
        const teamUsers = latestUsers.filter(u => 
          u.registrationDetails?.[sanitizedEventId]?.teamCode === activeTeamCode
        );
        if (teamUsers.length > 0) {
          recipientUsers = teamUsers;
        }
      }

      for (const recipient of recipientUsers) {
        if (!recipient.email) continue;
        const userEventIds = recipient.registeredEvents || [];
        const eventsList = userEventIds.map((eId) => {
          const ev = allEvents.find((e) => e.id === eId);
          const detail = recipient.registrationDetails?.[eId];
          return {
            id: eId,
            title: ev?.title || eId,
            category: ev?.category || 'Event',
            day: ev?.day,
            date: ev?.date,
            time: ev?.time,
            venue: ev?.venue,
            teamName: detail?.teamName,
            teamCode: detail?.teamCode,
            status: detail?.status || 'confirmed',
            paymentStatus: detail?.paymentStatus || 'unpaid',
            price: ev?.price,
            whatsappLink: ev?.whatsappLink
          };
        });

        // Fire and forget email dispatch in background for each team member
        void sendRegisteredEventsEmail({
          to: recipient.email,
          fullName: recipient.fullName,
          rollNo: recipient.rollNo,
          branch: recipient.branch || 'GENERAL',
          eventsList
        });
      }
    } catch (emailErr) {
      console.error('Failed to trigger automatic payment email:', emailErr);
    }

    return NextResponse.json({ success: true, message: 'Payment status updated to paid.' });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_DESK') {
      return NextResponse.json({ error: 'Unauthorized: Offline desk or admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to mark payment.' }, { status: 500 });
  }
}
