import { NextResponse } from 'next/server';
import { verifyAdminAuth } from '../../../../../lib/auth';
import { getTransporter } from '../../../../../lib/email';

/**
 * POST /api/admin/settings/email/test
 * Sends a test email to verify the current SMTP configuration.
 * Body: { to?: string }  — defaults to the SMTP user address if not provided.
 */
export async function POST(request: Request) {
  try {
    const { email: adminEmail } = verifyAdminAuth(request);

    const body       = await request.json().catch(() => ({}));
    const targetEmail = (body.to || adminEmail || '').trim();

    if (!targetEmail) {
      return NextResponse.json(
        { error: 'No destination email address provided and no admin email in token.' },
        { status: 400 }
      );
    }

    const transporter = await getTransporter();

    if (!transporter) {
      return NextResponse.json(
        {
          success: false,
          error: 'SMTP is not configured. Set SMTP host, user, and password in the Email Settings panel or via environment variables.',
        },
        { status: 503 }
      );
    }

    const smtpUser = process.env.SMTP_USER || 'register@facesinvictus.online';
    const emailFrom = `FACES 2026 INVICTUS <${smtpUser}>`;

    await transporter.sendMail({
      from:    emailFrom,
      to:      targetEmail,
      subject: 'FACES 2026 – SMTP Test Email ✅',
      text:    'This is a test email from the FACES 2026 admin panel. SMTP is configured correctly.',
      html: `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>SMTP Test</title></head>
<body style="margin:0;padding:0;background:#050608;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#fff;">
  <table width="100%" cellspacing="0" cellpadding="0" style="background:#050608;padding:40px 10px;">
    <tr><td align="center">
      <table width="100%" cellspacing="0" cellpadding="0"
        style="max-width:560px;background:#0c0d12;border:1px solid rgba(233,156,5,0.3);border-radius:16px;overflow:hidden;">
        <tr>
          <td style="background:linear-gradient(135deg,#181920,#0c0d12);padding:26px 36px;border-bottom:2px solid #E99C05;text-align:center;">
            <h1 style="color:#E99C05;font-size:24px;font-weight:800;letter-spacing:3px;margin:0;text-transform:uppercase;">FACES 2026</h1>
            <p style="color:#a1a1aa;font-size:12px;margin:5px 0 0;text-transform:uppercase;letter-spacing:1px;">Admin · SMTP Test</p>
          </td>
        </tr>
        <tr>
          <td style="padding:30px 36px;">
            <div style="text-align:center;margin-bottom:20px;font-size:48px;">✅</div>
            <p style="font-size:15px;color:#e4e4e7;text-align:center;margin-top:0;">
              SMTP is configured correctly.
            </p>
            <p style="font-size:13px;color:#a1a1aa;text-align:center;line-height:1.6;">
              This test email was sent at <strong>${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</strong>
              from the FACES 2026 admin panel.
            </p>
          </td>
        </tr>
        <tr>
          <td style="background:#07080a;padding:16px 36px;border-top:1px solid #181920;text-align:center;">
            <p style="color:#52525b;font-size:11px;margin:0;">FACES 2026 Admin Panel &bull; Automated Test</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    });

    return NextResponse.json({
      success: true,
      message: `Test email sent successfully to ${targetEmail}.`,
    });
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin privileges required.' }, { status: 401 });
    }
    return NextResponse.json(
      { error: `Failed to send test email: ${err.message || 'Unknown SMTP error'}` },
      { status: 500 }
    );
  }
}
