import { NextResponse } from 'next/server';
import { getPaymentSettingsFromDb } from '../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const settings = await getPaymentSettingsFromDb();
    return NextResponse.json({
      success: true,
      enableOnlinePayment: settings.enableOnlinePayment,
      preRegistrationOnly: settings.preRegistrationOnly,
      enforceSameDepartment: settings.enforceSameDepartment,
      razorpayKeyId: settings.razorpayKeyId,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch payment settings' }, { status: 500 });
  }
}
