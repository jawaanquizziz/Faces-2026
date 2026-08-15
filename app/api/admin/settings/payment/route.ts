import { NextResponse } from 'next/server';
import { getPaymentSettingsFromDb, savePaymentSettingsToDb } from '../../../../lib/db';
import { verifyAdminAuth } from '../../../../lib/auth';

export async function GET(request: Request) {
  try {
    verifyAdminAuth(request);
    const settings = await getPaymentSettingsFromDb();
    return NextResponse.json({
      success: true,
      enableOnlinePayment: settings.enableOnlinePayment,
      preRegistrationOnly: settings.preRegistrationOnly,
    });
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: err.message || 'Failed to fetch admin payment settings' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    verifyAdminAuth(request);
    const body = await request.json();
    const { enableOnlinePayment, preRegistrationOnly } = body;

    if (typeof enableOnlinePayment !== 'boolean') {
      return NextResponse.json({ error: 'enableOnlinePayment boolean is required.' }, { status: 400 });
    }
    if (preRegistrationOnly !== undefined && typeof preRegistrationOnly !== 'boolean') {
      return NextResponse.json({ error: 'preRegistrationOnly must be a boolean.' }, { status: 400 });
    }

    await savePaymentSettingsToDb({
      enableOnlinePayment,
      preRegistrationOnly: preRegistrationOnly ?? false,
    });

    return NextResponse.json({
      success: true,
      message: 'Payment settings updated successfully.',
      enableOnlinePayment,
      preRegistrationOnly: preRegistrationOnly ?? false,
    });
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: err.message || 'Failed to save payment settings' }, { status: 500 });
  }
}
