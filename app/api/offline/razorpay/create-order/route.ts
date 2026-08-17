import { NextResponse } from 'next/server';
import { verifyOfflineDeskAuth } from '../../../../lib/auth';
import { getEventsFromDb } from '../../../../lib/db';

const RAZORPAY_KEY_ID     = process.env.RAZORPAY_KEY_ID     || '';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';

export async function POST(request: Request) {
  try {
    verifyOfflineDeskAuth(request);

    const { rollNo, eventId, amount, currency = 'INR', eventTitle } = await request.json();

    if (!rollNo || !eventId || !amount) {
      return NextResponse.json(
        { error: 'rollNo, eventId, and amount are required.' },
        { status: 400 },
      );
    }

    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
      return NextResponse.json(
        { error: 'Razorpay is not configured. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to your environment variables.' },
        { status: 503 },
      );
    }

    const events = await getEventsFromDb();
    const ev = events.find((e) => e.id === eventId);

    // Amount must be in paise (multiply by 100)
    const amountInPaise = Math.round(Number(amount) * 100);

    const orderPayload = {
      amount:   amountInPaise,
      currency,
      receipt:  `offline_${rollNo}_${eventId}_${Date.now()}`,
      notes: {
        roll_no:     rollNo,
        event_id:    eventId,
        event_title: eventTitle || ev?.title || eventId,
        club:        ev?.club || 'Council',
        source:      'offline_desk',
      },
    };


    const credentials = Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64');

    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method:  'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization:  `Basic ${credentials}`,
      },
      body: JSON.stringify(orderPayload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData?.error?.description || 'Failed to create Razorpay order.');
    }

    const order = await response.json();

    return NextResponse.json({
      orderId:  order.id,
      amount:   order.amount,
      currency: order.currency,
      keyId:    RAZORPAY_KEY_ID,
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_DESK') {
      return NextResponse.json({ error: 'Unauthorized: Offline desk or admin access required.' }, { status: 401 });
    }
    return NextResponse.json(
      { error: error.message || 'Failed to create Razorpay order.' },
      { status: 500 },
    );
  }
}
