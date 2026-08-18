import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { verifyUserAuth } from '../../../lib/auth';
import {
  getUsersFromDb,
  getTeamsFromDb,
  saveUserToDb,
  saveTeamToDb,
  getEventsFromDb,
} from '../../../lib/db';
import { sendRegisteredEventsEmail } from '../../../lib/email';

const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';

export async function POST(request: Request) {
  try {
    // Must be a logged-in student
    let authUser: { rollNo: string; email: string };
    try {
      authUser = verifyUserAuth(request);
    } catch {
      return NextResponse.json({ error: 'Unauthorized: Please log in.' }, { status: 401 });
    }

    if (!RAZORPAY_KEY_SECRET) {
      return NextResponse.json(
        { error: 'Razorpay is not configured on the server.' },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      eventId,
    } = body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !eventId) {
      return NextResponse.json(
        { error: 'Missing required fields: razorpay_order_id, razorpay_payment_id, razorpay_signature, eventId.' },
        { status: 400 }
      );
    }

    // ── Step 1: Verify HMAC-SHA256 signature server-side ──────────────────────
    const signatureBody = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', RAZORPAY_KEY_SECRET)
      .update(signatureBody)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json(
        { error: 'Payment verification failed: invalid signature.' },
        { status: 400 }
      );
    }

    // ── Step 2: Load user and confirm they are registered for the event ───────
    const [users, teams] = await Promise.all([getUsersFromDb(), getTeamsFromDb()]);
    const emailLower = authUser.email.toLowerCase();
    const user = users.find((u) => u.email.toLowerCase() === emailLower);

    if (!user) {
      return NextResponse.json({ error: 'User account not found.' }, { status: 404 });
    }

    if (!user.registeredEvents?.includes(eventId)) {
      return NextResponse.json(
        { error: 'You are not registered for this event.' },
        { status: 400 }
      );
    }

    const detail = user.registrationDetails?.[eventId] as any;
    if (detail?.paymentStatus === 'paid') {
      // Idempotent: already paid, return current user state
      return NextResponse.json(user);
    }

    // ── Step 3: Mark the user (and all team members) as paid ─────────────────
    const now = new Date().toISOString();

    if (!user.registrationDetails) user.registrationDetails = {};
    if (!user.registrationDetails[eventId]) {
      user.registrationDetails[eventId] = { phoneNo: user.phoneNo || '' } as any;
    }
    (user.registrationDetails[eventId] as any).paymentStatus = 'paid';
    (user.registrationDetails[eventId] as any).status = 'confirmed';
    (user.registrationDetails[eventId] as any).paymentId = razorpay_payment_id;
    (user.registrationDetails[eventId] as any).orderId = razorpay_order_id;
    (user.registrationDetails[eventId] as any).paidAt = now;
    await saveUserToDb(user);

    // If team event, mark the team object + all teammates as paid
    const teamCode = (user.registrationDetails[eventId] as any)?.teamCode;
    if (teamCode) {
      const teamObj = teams.find((t: any) => t.teamCode === teamCode && t.eventId === eventId);
      if (teamObj) {
        teamObj.paymentStatus = 'paid';
        await saveTeamToDb(teamObj);
      }

      for (const u of users) {
        if (
          u.email.toLowerCase() !== emailLower &&
          u.registrationDetails?.[eventId]?.teamCode === teamCode
        ) {
          if (!u.registrationDetails) u.registrationDetails = {};
          (u.registrationDetails[eventId] as any).paymentStatus = 'paid';
          (u.registrationDetails[eventId] as any).status = 'confirmed';
          (u.registrationDetails[eventId] as any).paymentId = razorpay_payment_id;
          (u.registrationDetails[eventId] as any).orderId = razorpay_order_id;
          (u.registrationDetails[eventId] as any).paidAt = now;
          await saveUserToDb(u);
        }
      }
    }

    // ── Step 4: Dispatch updated registration summary email with invoice and WhatsApp links ──
    try {
      const allEvents = await getEventsFromDb();
      const recipientUsers = teamCode
        ? users.filter(u => u.registrationDetails?.[eventId]?.teamCode === teamCode)
        : [user];

      for (const recipient of recipientUsers) {
        if (!recipient.email) continue;
        const userEventIds = recipient.registeredEvents || [];
        const eventsList = userEventIds.map((eId) => {
          const ev = allEvents.find((e) => e.id === eId);
          const d = recipient.registrationDetails?.[eId];
          return {
            id: eId,
            title: ev?.title || eId,
            category: ev?.category || 'Event',
            day: ev?.day,
            date: ev?.date,
            time: ev?.time,
            venue: ev?.venue,
            teamName: d?.teamName,
            teamCode: d?.teamCode,
            status: d?.status || 'confirmed',
            paymentStatus: d?.paymentStatus || 'unpaid',
            price: ev?.price,
            whatsappLink: ev?.whatsappLink
          };
        });

        void sendRegisteredEventsEmail({
          to: recipient.email,
          fullName: recipient.fullName,
          rollNo: recipient.rollNo,
          branch: recipient.branch || 'GENERAL',
          eventsList
        });
      }
    } catch (emailErr) {
      console.error('[verify-payment] Failed to send updated email:', emailErr);
    }

    return NextResponse.json(user);
  } catch (error: any) {
    console.error('[verify-payment] error:', error);
    return NextResponse.json(
      { error: error.message || 'Payment verification failed.' },
      { status: 500 }
    );
  }
}
