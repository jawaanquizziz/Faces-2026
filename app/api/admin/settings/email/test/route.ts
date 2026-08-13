import { NextResponse } from 'next/server';
import { getSmtpSettingsFromDb } from '../../../../../lib/db';
import { getTransporter } from '../../../../../lib/email';
import { verifyAdminAuth } from '../../../../../lib/auth';

export async function POST(request: Request) {
  try {
    verifyAdminAuth(request);
    const { testEmail } = await request.json();

    if (!testEmail || !testEmail.includes('@')) {
      return NextResponse.json({ error: 'Valid test email address is required!' }, { status: 400 });
    }

    const smtpSettings = await getSmtpSettingsFromDb();
    const transporter = getTransporter(smtpSettings);

    if (!transporter) {
      return NextResponse.json(
        { error: 'SMTP settings are incomplete! Please fill in Host, Port, Username, and Password.' },
        { status: 400 }
      );
    }

    await transporter.sendMail({
      from: smtpSettings.emailFrom || 'FACES 2026 INVICTUS <noreply@faces2026.com>',
      to: testEmail.trim(),
      subject: 'Test Email - FACES 2026 INVICTUS SMTP Verification',
      html: `
        <div style="font-family: sans-serif; padding: 25px; background: #0c0d12; color: #ffffff; border-radius: 16px; border: 2px solid #E99C05;">
          <h2 style="color: #E99C05; margin-top: 0;">✓ SMTP Configuration Working!</h2>
          <p style="color: #d4d4d8; font-size: 14px;">
            This is a test email sent from the <strong>FACES 2026 INVICTUS Admin Console</strong>. Your SMTP server credentials are properly connected and ready to send student passwords and event tickets.
          </p>
          <div style="font-size: 12px; color: #a1a1aa; border-top: 1px solid #27272a; pt: 15px; margin-top: 20px;">
            Sent at: ${new Date().toLocaleString()}
          </div>
        </div>
      `,
    });

    return NextResponse.json({
      success: true,
      message: `Test email sent successfully to ${testEmail}!`,
    });
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin privileges required.' }, { status: 401 });
    }
    return NextResponse.json(
      { error: err.message || 'Failed to send test email. Check host, port, username, and password.' },
      { status: 500 }
    );
  }
}
