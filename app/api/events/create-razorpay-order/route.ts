import { NextResponse } from 'next/server';
import { verifyUserAuth } from '../../../lib/auth';
import { getEventsFromDb } from '../../../lib/db';

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';

export async function POST(request: Request) {
  try {
    let authUser: { rollNo: string; email: string };
    try {
      authUser = verifyUserAuth(request);
    } catch {
      return NextResponse.json({ error: 'Unauthorized: Please log in to make payments.' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { eventId } = body || {};
    if (!eventId) {
      return NextResponse.json({ error: 'eventId is required.' }, { status: 400 });
    }

    const events = await getEventsFromDb();
    const event = events.find((e) => e.id === eventId);
    if (!event) {
      return NextResponse.json({ error: 'Event not found.' }, { status: 404 });
    }

    const price = event.price || 150;
    const amountInPaise = Math.round(price * 100);

    if (!RAZORPAY_KEY_ID) {
      return NextResponse.json({ error: 'Razorpay is not configured on the server. Key ID missing.' }, { status: 503 });
    }

    // If secret is present, create order with Razorpay API
    if (RAZORPAY_KEY_SECRET) {
      const orderPayload = {
        amount: amountInPaise,
        currency: 'INR',
        receipt: `reg_${authUser.rollNo}_${eventId}_${Date.now()}`,
        notes: {
          roll_no: authUser.rollNo,
          email: authUser.email,
          event_id: eventId,
          event_title: event.title,
          club: event.club || 'Council',
          source: 'student_online',
        },

      };

      const credentials = Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64');
      const response = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Basic ${credentials}`
        },
        body: JSON.stringify(orderPayload)
      });

      if (response.ok) {
        const order = await response.json();
        return NextResponse.json({
          orderId: order.id,
          amount: order.amount,
          currency: order.currency,
          keyId: RAZORPAY_KEY_ID
        });
      }
    }

    // Fallback if no secret or order API failed (e.g. test key without backend order requirement)
    return NextResponse.json({
      orderId: null,
      amount: amountInPaise,
      currency: 'INR',
      keyId: RAZORPAY_KEY_ID
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to initiate Razorpay payment.' }, { status: 500 });
  }
}
