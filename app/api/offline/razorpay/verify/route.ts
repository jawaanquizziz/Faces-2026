import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { verifyOfflineDeskAuth } from '../../../../lib/auth';

const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';

export async function POST(request: Request) {
  try {
    verifyOfflineDeskAuth(request);

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, rollNo, eventId } =
      await request.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: 'Missing Razorpay payment verification fields.' },
        { status: 400 },
      );
    }

    if (!RAZORPAY_KEY_SECRET) {
      return NextResponse.json(
        { error: 'Razorpay is not configured on the server.' },
        { status: 503 },
      );
    }

    // HMAC-SHA256 signature verification
    const body              = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json(
        { error: 'Payment verification failed. Invalid signature.' },
        { status: 400 },
      );
    }

    // If rollNo and eventId are provided, mark as paid in DB
    if (rollNo && eventId) {
      const markPaidRes = await fetch(
        new URL('/api/offline/mark-paid', process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').href,
        {
          method:  'POST',
          headers: {
            'Content-Type': 'application/json',
            // Forward the caller's cookie so mark-paid auth check passes
            Cookie: request.headers.get('Cookie') || '',
          },
          body: JSON.stringify({ rollNo, eventId, method: 'online', razorpayPaymentId: razorpay_payment_id }),
        },
      );

      if (!markPaidRes.ok) {
        console.error('Failed to mark payment in DB after Razorpay verification.');
      }
    }

    return NextResponse.json({
      success:   true,
      message:   'Payment verified successfully.',
      paymentId: razorpay_payment_id,
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_DESK') {
      return NextResponse.json({ error: 'Unauthorized: Offline desk or admin access required.' }, { status: 401 });
    }
    return NextResponse.json(
      { error: error.message || 'Payment verification failed.' },
      { status: 500 },
    );
  }
}
