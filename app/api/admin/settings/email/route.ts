import { NextResponse } from 'next/server';
import { getSmtpSettingsFromDb, saveSmtpSettingsToDb } from '../../../../lib/db';
import { verifyAdminAuth } from '../../../../lib/auth';

export async function GET(request: Request) {
  try {
    verifyAdminAuth(request);
    const settings = await getSmtpSettingsFromDb();
    return NextResponse.json({
      success: true,
      smtpHost: settings.smtpHost,
      smtpPort: settings.smtpPort,
      smtpUser: settings.smtpUser,
      emailFrom: settings.emailFrom,
      hasSmtpPass: Boolean(settings.smtpPass),
    });
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin privileges required.' }, { status: 401 });
    }
    return NextResponse.json({ error: err.message || 'Failed to fetch SMTP settings' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    verifyAdminAuth(request);
    const body = await request.json();
    const { smtpHost, smtpPort, smtpUser, smtpPass, emailFrom } = body;

    await saveSmtpSettingsToDb({
      ...(smtpHost !== undefined && { smtpHost: String(smtpHost).trim() }),
      ...(smtpPort !== undefined && { smtpPort: Number(smtpPort) }),
      ...(smtpUser !== undefined && { smtpUser: String(smtpUser).trim() }),
      ...(smtpPass ? { smtpPass: String(smtpPass).trim() } : {}),
      ...(emailFrom !== undefined && { emailFrom: String(emailFrom).trim() }),
    });

    return NextResponse.json({
      success: true,
      message: 'SMTP Email server settings saved successfully.',
    });
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin privileges required.' }, { status: 401 });
    }
    return NextResponse.json({ error: err.message || 'Failed to save SMTP settings' }, { status: 500 });
  }
}
