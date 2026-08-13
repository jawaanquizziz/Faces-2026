import nodemailer from 'nodemailer';
import { getSmtpSettingsFromDb } from './db';

export interface WelcomeEmailParams {
  to: string;
  fullName: string;
  rollNo: string;
  branch: string;
  password: string;
}

export interface LoginAlertEmailParams {
  to: string;
  fullName: string;
  rollNo: string;
  loginTime: string;
  loginIp?: string;
}

/**
 * Returns a nodemailer transporter.
 * Priority: DB-stored SMTP settings → SMTP_* env vars.
 * Returns null if SMTP is not configured in either source.
 */
export async function getTransporter(overrideSettings?: {
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPass?: string;
}) {
  // Pull live settings from DB (set by admin panel), with env-var fallback
  const dbSettings = await getSmtpSettingsFromDb().catch(() => null);

  const host = overrideSettings?.smtpHost || dbSettings?.smtpHost || process.env.SMTP_HOST || '';
  const port = Number(overrideSettings?.smtpPort || dbSettings?.smtpPort || process.env.SMTP_PORT || 587);
  const user = overrideSettings?.smtpUser || dbSettings?.smtpUser || process.env.SMTP_USER || '';
  const pass = overrideSettings?.smtpPass || dbSettings?.smtpPass || process.env.SMTP_PASS || '';

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    tls: {
      rejectUnauthorized: process.env.NODE_ENV === 'production',
    },
  });
}

export async function isMailerConfigured(): Promise<boolean> {
  const dbSettings = await getSmtpSettingsFromDb().catch(() => null);
  return Boolean(
    (dbSettings?.smtpHost && dbSettings?.smtpUser && dbSettings?.smtpPass) ||
    (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
  );
}

// ─── Shared HTML helpers ──────────────────────────────────────────────────────

function emailShell(bodyContent: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>FACES 2026</title>
</head>
<body style="margin:0;padding:0;background-color:#050608;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#ffffff;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color:#050608;padding:40px 10px;">
    <tr>
      <td align="center">
        <table width="100%" border="0" cellspacing="0" cellpadding="0"
          style="max-width:600px;background-color:#0c0d12;border:1px solid rgba(233,156,5,0.3);border-radius:16px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,0.8);">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#181920 0%,#0c0d12 100%);padding:28px 40px;border-bottom:2px solid #E99C05;text-align:center;">
              <h1 style="color:#E99C05;font-size:26px;font-weight:800;text-transform:uppercase;letter-spacing:3px;margin:0;">FACES 2026</h1>
              <p style="color:#a1a1aa;font-size:12px;margin:6px 0 0 0;text-transform:uppercase;letter-spacing:1px;">Annual College Festival Portal</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px 40px;">
              ${bodyContent}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#07080a;padding:18px 40px;border-top:1px solid #181920;text-align:center;">
              <p style="color:#52525b;font-size:11px;margin:0;">
                FACES 2026 Student Portal &bull; Automated Notification &bull; Do not reply to this email.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function credentialBox(rollNo: string, fullName: string, branch: string, email: string, password?: string): string {
  return `
    <div style="background-color:#12141c;border:1px solid rgba(233,156,5,0.4);border-radius:12px;padding:22px;margin:20px 0;">
      <table width="100%" border="0" cellspacing="0" cellpadding="6">
        <tr>
          <td width="35%" style="font-size:12px;color:#71717a;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Full Name</td>
          <td style="font-size:14px;color:#ffffff;font-weight:600;">${fullName}</td>
        </tr>
        <tr>
          <td style="font-size:12px;color:#71717a;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Roll Number</td>
          <td style="font-size:14px;color:#E99C05;font-weight:700;">${rollNo}</td>
        </tr>
        <tr>
          <td style="font-size:12px;color:#71717a;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Branch</td>
          <td style="font-size:14px;color:#ffffff;">${branch}</td>
        </tr>
        <tr>
          <td style="font-size:12px;color:#71717a;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Email</td>
          <td style="font-size:14px;color:#ffffff;">${email}</td>
        </tr>
      </table>
      ${password ? `
      <div style="margin-top:18px;padding-top:14px;border-top:1px dashed rgba(255,255,255,0.1);">
        <div style="font-size:11px;color:#E99C05;text-transform:uppercase;letter-spacing:1px;font-weight:700;margin-bottom:8px;">Account Password</div>
        <div style="font-size:20px;font-weight:700;font-family:'Courier New',Courier,monospace;color:#ffffff;background:#07080a;padding:12px 16px;border-radius:8px;border:1px solid rgba(233,156,5,0.5);letter-spacing:1px;">${password}</div>
      </div>` : ''}
    </div>`;
}

// ─── Welcome / Registration Email ─────────────────────────────────────────────

/**
 * Sends welcome account credentials email to a newly registered student.
 */
export async function sendWelcomeEmail({ to, fullName, rollNo, branch, password }: WelcomeEmailParams): Promise<boolean> {
  const emailFrom = process.env.EMAIL_FROM || 'FACES 2026 Festival <noreply@faces2026.com>';
  const subject = `Welcome to FACES 2026 – Your Account Credentials (${rollNo})`;

  const html = emailShell(`
    <p style="font-size:16px;color:#e4e4e7;margin-top:0;">
      Hello <strong style="color:#ffffff;">${fullName}</strong>,
    </p>
    <p style="font-size:14px;color:#a1a1aa;line-height:1.6;">
      Welcome to the official portal for <strong>FACES 2026</strong>!
      Your registration was completed successfully. Here are your login credentials:
    </p>

    ${credentialBox(rollNo, fullName, branch, to, password)}

    <p style="font-size:13px;color:#a1a1aa;line-height:1.6;margin-top:16px;">
      💡 <strong>Tip:</strong> Log in using your <strong>Roll Number (${rollNo})</strong> and the password above.
      Keep this email safe.
    </p>
  `);

  const text = `Hello ${fullName},\n\nWelcome to FACES 2026!\n\nYour login credentials:\n- Roll Number: ${rollNo}\n- Branch: ${branch}\n- Email: ${to}\n- Password: ${password}\n\nLog in at the portal using your Roll Number and password.\n\n— FACES 2026 Festival Team`;

  return sendMail({ from: emailFrom, to, subject, html, text });
}

// ─── Login Notification Email ─────────────────────────────────────────────────

/**
 * Sends a login notification / credential reminder email after successful login.
 */
export async function sendLoginNotificationEmail({ to, fullName, rollNo, loginTime, loginIp }: LoginAlertEmailParams): Promise<boolean> {
  const emailFrom = process.env.EMAIL_FROM || 'FACES 2026 Festival <noreply@faces2026.com>';
  const subject = `FACES 2026 – Login Notification (${rollNo})`;

  const html = emailShell(`
    <p style="font-size:16px;color:#e4e4e7;margin-top:0;">
      Hello <strong style="color:#ffffff;">${fullName}</strong>,
    </p>
    <p style="font-size:14px;color:#a1a1aa;line-height:1.6;">
      A successful login was recorded on your <strong>FACES 2026</strong> account.
    </p>

    <div style="background-color:#12141c;border:1px solid rgba(233,156,5,0.4);border-radius:12px;padding:22px;margin:20px 0;">
      <table width="100%" border="0" cellspacing="0" cellpadding="6">
        <tr>
          <td width="35%" style="font-size:12px;color:#71717a;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Roll Number</td>
          <td style="font-size:14px;color:#E99C05;font-weight:700;">${rollNo}</td>
        </tr>
        <tr>
          <td style="font-size:12px;color:#71717a;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Login Time</td>
          <td style="font-size:14px;color:#ffffff;">${loginTime}</td>
        </tr>
        ${loginIp ? `
        <tr>
          <td style="font-size:12px;color:#71717a;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">IP Address</td>
          <td style="font-size:14px;color:#ffffff;">${loginIp}</td>
        </tr>` : ''}
      </table>
    </div>

    <p style="font-size:13px;color:#a1a1aa;line-height:1.6;">
      🔒 If this was <strong>not you</strong>, please change your password immediately by contacting the festival desk.
    </p>
  `);

  const text = `Hello ${fullName},\n\nA login was recorded on your FACES 2026 account.\n\nRoll Number: ${rollNo}\nLogin Time: ${loginTime}${loginIp ? `\nIP Address: ${loginIp}` : ''}\n\nIf this was not you, contact the festival desk immediately.\n\n— FACES 2026 Festival Team`;

  return sendMail({ from: emailFrom, to, subject, html, text });
}

// ─── Internal send helper ─────────────────────────────────────────────────────

async function sendMail(opts: { from: string; to: string; subject: string; html: string; text: string }): Promise<boolean> {
  const transporter = await getTransporter();

  if (!transporter) {
    console.log(`[Email] SMTP not configured — skipping email to ${opts.to} | subject: ${opts.subject}`);
    return false;
  }

  try {
    await transporter.sendMail({
      from:    opts.from,
      to:      opts.to,
      subject: opts.subject,
      text:    opts.text,
      html:    opts.html,
    });
    console.log(`[Email] ✓ Sent "${opts.subject}" → ${opts.to}`);
    return true;
  } catch (error) {
    console.error(`[Email] ✗ Failed to send "${opts.subject}" → ${opts.to}:`, error);
    return false;
  }
}
