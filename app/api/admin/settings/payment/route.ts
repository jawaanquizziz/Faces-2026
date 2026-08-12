import { NextResponse } from 'next/server';
import { getPaymentSettingsFromDb, savePaymentSettingsToDb } from '../../../../lib/db';

export async function GET() {
  try {
    const settings = await getPaymentSettingsFromDb();
    return NextResponse.json({
      success: true,
      enableOnlinePayment: settings.enableOnlinePayment,
      razorpayKeyId: settings.razorpayKeyId,
      hasKeySecret: Boolean(settings.razorpayKeySecret),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch admin payment settings' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { enableOnlinePayment, razorpayKeyId, razorpayKeySecret } = body;

    if (typeof enableOnlinePayment !== 'boolean') {
      return NextResponse.json({ error: 'enableOnlinePayment boolean is required.' }, { status: 400 });
    }

    await savePaymentSettingsToDb({
      enableOnlinePayment,
      razorpayKeyId,
      razorpayKeySecret,
    });

    return NextResponse.json({
      success: true,
      message: 'Payment gateway settings updated successfully.',
      enableOnlinePayment,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to save payment settings' }, { status: 500 });
  }
}
