import { NextResponse } from 'next/server';
import { savePaymentSettingsToDb, getPaymentSettingsFromDb } from '../../lib/db';

export async function GET() {
  try {
    console.log("Triggering test save settings...");
    await savePaymentSettingsToDb({
      enableOnlinePayment: false,
      preRegistrationOnly: true
    });
    console.log("Save complete. Fetching updated settings...");
    const settings = await getPaymentSettingsFromDb();
    return NextResponse.json({ success: true, settings });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message });
  }
}
