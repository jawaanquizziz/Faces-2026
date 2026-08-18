import { NextResponse } from 'next/server';
import crypto from 'crypto';
import {
  getUsersFromDb,
  getTeamsFromDb,
  saveUserToDb,
  saveTeamToDb,
  getEventsFromDb,
  updateEventPaymentInSupabase,
} from '../../../lib/db';
import { sendRegisteredEventsEmail } from '../../../lib/email';

const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET || '';

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature');

    // ── Signature Verification ──────────────────────────────────────────────
    if (RAZORPAY_WEBHOOK_SECRET && signature) {
      const expectedSignature = crypto
        .createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
        .update(rawBody)
        .digest('hex');

      if (expectedSignature !== signature) {
        console.warn('[razorpay-webhook] Invalid webhook signature detected.');
        return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
      }
    }

    let payload: any = {};
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const event = payload.event;
    // Process captured payments or paid orders
    if (event !== 'payment.captured' && event !== 'order.paid') {
      return NextResponse.json({ status: 'ignored', message: `Event ${event} ignored` });
    }

    const paymentEntity = payload.payload?.payment?.entity || payload.payload?.order?.entity;
    if (!paymentEntity) {
      return NextResponse.json({ status: 'ok', message: 'No entity found in payload' });
    }

    const notes = paymentEntity.notes || {};
    const rollNo = notes.roll_no || notes.rollNo;
    const email = notes.email;
    const eventId = notes.event_id || notes.eventId;
    const paymentId = paymentEntity.id || paymentEntity.payment_id;
    const orderId = paymentEntity.order_id;

    if ((!rollNo && !email) || !eventId) {
      console.warn('[razorpay-webhook] Webhook received but missing roll_no/email or event_id in notes.');
      return NextResponse.json({ status: 'ok', message: 'Notes missing roll_no/email or event_id' });
    }

    // ── Idempotent Payment Confirmation in Database ──────────────────────────
    const [users, teams] = await Promise.all([getUsersFromDb(), getTeamsFromDb()]);
    const rollUpper = (rollNo || '').trim().toUpperCase();
    const emailLower = (email || '').trim().toLowerCase();

    const user = users.find(
      (u) =>
        (rollUpper && u.rollNo?.toUpperCase() === rollUpper) ||
        (emailLower && u.email?.toLowerCase() === emailLower)
    );

    if (!user) {
      console.warn(`[razorpay-webhook] User not found for roll: ${rollNo}, email: ${email}`);
      return NextResponse.json({ status: 'ok', message: 'User not found' });
    }

    const now = new Date().toISOString();

    if (!user.registrationDetails) user.registrationDetails = {};
    if (!user.registrationDetails[eventId]) {
      user.registrationDetails[eventId] = { phoneNo: user.phoneNo || '' } as any;
    }

    // Check idempotency: if already paid, skip DB write
    const currentDetail = user.registrationDetails[eventId] as any;
    if (currentDetail?.paymentStatus === 'paid') {
      return NextResponse.json({ status: 'ok', message: 'Payment already recorded (idempotent)' });
    }

    currentDetail.paymentStatus = 'paid';
    currentDetail.status = 'confirmed';
    currentDetail.paymentMethod = 'online';
    if (paymentId) currentDetail.razorpayPaymentId = paymentId;
    if (orderId) currentDetail.orderId = orderId;
    currentDetail.paidAt = now;

    await saveUserToDb(user);

    // If team event, mark Team & teammates as paid
    const teamCode = currentDetail?.teamCode;
    if (teamCode) {
      const teamObj = teams.find((t: any) => t.teamCode === teamCode && t.eventId === eventId);
      if (teamObj) {
        teamObj.paymentStatus = 'paid';
        await saveTeamToDb(teamObj);
      }

      for (const u of users) {
        if (
          u.email.toLowerCase() !== user.email.toLowerCase() &&
          u.registrationDetails?.[eventId]?.teamCode === teamCode
        ) {
          if (!u.registrationDetails) u.registrationDetails = {};
          (u.registrationDetails[eventId] as any).paymentStatus = 'paid';
          (u.registrationDetails[eventId] as any).status = 'confirmed';
          (u.registrationDetails[eventId] as any).paymentMethod = 'online';
          if (paymentId) (u.registrationDetails[eventId] as any).razorpayPaymentId = paymentId;
          if (orderId) (u.registrationDetails[eventId] as any).orderId = orderId;
          (u.registrationDetails[eventId] as any).paidAt = now;
          await saveUserToDb(u);
        }
      }
    }

    // Sync to Supabase in background if enabled
    if (paymentId) {
      void updateEventPaymentInSupabase({
        eventId,
        rollNo: user.rollNo,
        razorpayPaymentId: paymentId,
        status: 'paid',
      }).catch((e) => console.error('[razorpay-webhook] Supabase sync error:', e));
    }

    // Trigger ticket summary email
    try {
      const allEvents = await getEventsFromDb();
      const userEventIds = user.registeredEvents || [];
      const eventsList = userEventIds.map((eId) => {
        const ev = allEvents.find((e) => e.id === eId);
        const detail = user.registrationDetails?.[eId];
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
          whatsappLink: ev?.whatsappLink,
        };
      });

      void sendRegisteredEventsEmail({
        to: user.email,
        fullName: user.fullName,
        rollNo: user.rollNo,
        branch: user.branch || 'GENERAL',
        eventsList,
      });
    } catch (emailErr) {
      console.error('[razorpay-webhook] Email send error:', emailErr);
    }

    return NextResponse.json({ status: 'ok', message: 'Webhook processed successfully' });
  } catch (error: any) {
    console.error('[razorpay-webhook] Error:', error);
    return NextResponse.json({ error: error.message || 'Webhook internal error' }, { status: 500 });
  }
}
