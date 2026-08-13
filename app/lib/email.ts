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

// ─── Auto Dark/Light Mode Email Shell ─────────────────────────────────────────

function emailShell(bodyContent: string): string {
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <title>FACES 2026 INVICTUS</title>
  <style>
    :root {
      color-scheme: light dark;
      supported-color-schemes: light dark;
    }

    /* ─── Light Mode (Default) ─── */
    body, .email-bg { background-color: #f4f4f5 !important; }
    .card-bg { background-color: #ffffff !important; }
    .card-border { border-color: #e4e4e7 !important; }
    .header-bg { background: linear-gradient(135deg, #0c0d12 0%, #1a1b24 100%) !important; }
    .brand-title { color: #E99C05 !important; }
    .brand-subtitle { color: #a1a1aa !important; }
    .body-text { color: #3f3f46 !important; }
    .body-heading { color: #18181b !important; }
    .cred-bg { background-color: #fafafa !important; }
    .cred-border { border-color: #e4e4e7 !important; }
    .cred-label { color: #71717a !important; }
    .cred-value { color: #18181b !important; }
    .cred-highlight { color: #b45309 !important; }
    .password-bg { background-color: #fffbeb !important; }
    .password-border { border-color: #f59e0b !important; }
    .password-value { color: #92400e !important; }
    .password-label { color: #b45309 !important; }
    .footer-bg { background-color: #fafafa !important; }
    .footer-text { color: #a1a1aa !important; }
    .divider { border-color: #e4e4e7 !important; }
    .tip-text { color: #71717a !important; }
    .tip-bg { background-color: #fefce8 !important; }
    .tip-border { border-color: #fde68a !important; }
    .alert-bg { background-color: #fef2f2 !important; }
    .alert-border { border-color: #fca5a5 !important; }
    .alert-text { color: #991b1b !important; }

    /* ─── Dark Mode ─── */
    @media (prefers-color-scheme: dark) {
      body, .email-bg { background-color: #050608 !important; }
      .card-bg { background-color: #0c0d12 !important; }
      .card-border { border-color: rgba(233,156,5,0.25) !important; }
      .header-bg { background: linear-gradient(135deg, #181920 0%, #0c0d12 100%) !important; }
      .body-text { color: #a1a1aa !important; }
      .body-heading { color: #ffffff !important; }
      .cred-bg { background-color: #12141c !important; }
      .cred-border { border-color: rgba(233,156,5,0.35) !important; }
      .cred-label { color: #71717a !important; }
      .cred-value { color: #ffffff !important; }
      .cred-highlight { color: #E99C05 !important; }
      .password-bg { background-color: #07080a !important; }
      .password-border { border-color: rgba(233,156,5,0.5) !important; }
      .password-value { color: #ffffff !important; }
      .password-label { color: #E99C05 !important; }
      .footer-bg { background-color: #07080a !important; }
      .footer-text { color: #52525b !important; }
      .divider { border-color: #1e1e2a !important; }
      .tip-text { color: #a1a1aa !important; }
      .tip-bg { background-color: rgba(233,156,5,0.08) !important; }
      .tip-border { border-color: rgba(233,156,5,0.3) !important; }
      .alert-bg { background-color: rgba(239,68,68,0.08) !important; }
      .alert-border { border-color: rgba(239,68,68,0.3) !important; }
      .alert-text { color: #fca5a5 !important; }
    }

    /* Gmail Dark Mode Override */
    [data-ogsc] .email-bg,
    [data-ogsc] body { background-color: #050608 !important; }
    [data-ogsc] .card-bg { background-color: #0c0d12 !important; }
    [data-ogsc] .body-text { color: #a1a1aa !important; }
    [data-ogsc] .body-heading { color: #ffffff !important; }
    [data-ogsc] .cred-bg { background-color: #12141c !important; }
    [data-ogsc] .cred-value { color: #ffffff !important; }
    [data-ogsc] .password-bg { background-color: #07080a !important; }
    [data-ogsc] .password-value { color: #ffffff !important; }

    /* Outlook Dark Mode Override */
    [data-ogsb] .email-bg,
    [data-ogsb] body { background-color: #050608 !important; }
    [data-ogsb] .card-bg { background-color: #0c0d12 !important; }
    [data-ogsb] .body-text { color: #a1a1aa !important; }
    [data-ogsb] .body-heading { color: #ffffff !important; }
  </style>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:AllowPNG/>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
</head>
<body class="email-bg" style="margin:0;padding:0;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" class="email-bg" style="padding:32px 12px;">
    <tr>
      <td align="center">
        <table width="100%" border="0" cellspacing="0" cellpadding="0" class="card-bg"
          style="max-width:580px;border-radius:16px;overflow:hidden;border:1px solid;" class="card-border">

          <!-- ═══ Header ═══ -->
          <tr>
            <td class="header-bg" style="padding:28px 36px;text-align:center;border-bottom:2px solid #E99C05;">
              <h1 class="brand-title" style="font-size:28px;font-weight:900;text-transform:uppercase;letter-spacing:4px;margin:0;color:#E99C05;">FACES 2026</h1>
              <p class="brand-subtitle" style="font-size:13px;margin:6px 0 0 0;text-transform:uppercase;letter-spacing:2px;font-weight:600;color:#a1a1aa;">INVICTUS</p>
            </td>
          </tr>

          <!-- ═══ Body ═══ -->
          <tr>
            <td style="padding:28px 36px;">
              ${bodyContent}
            </td>
          </tr>

          <!-- ═══ Footer ═══ -->
          <tr>
            <td class="footer-bg" style="padding:16px 36px;text-align:center;border-top:1px solid;" class="divider">
              <p class="footer-text" style="font-size:11px;margin:0;line-height:1.5;">
                FACES 2026 INVICTUS &bull; Automated Notification &bull; Do not reply to this email.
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

// ─── Credential Card ──────────────────────────────────────────────────────────

function credentialCard(params: {
  fullName: string;
  rollNo: string;
  branch: string;
  email: string;
  password?: string;
}): string {
  const { fullName, rollNo, branch, email, password } = params;

  const row = (label: string, value: string, isHighlight = false) => `
    <tr>
      <td class="cred-label" style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;padding:8px 12px;vertical-align:top;width:35%;color:#71717a;">${label}</td>
      <td class="${isHighlight ? 'cred-highlight' : 'cred-value'}" style="font-size:14px;font-weight:${isHighlight ? '700' : '600'};padding:8px 12px;color:${isHighlight ? '#b45309' : '#18181b'};">${value}</td>
    </tr>`;

  return `
    <div class="cred-bg" style="border-radius:12px;padding:4px;margin:20px 0;border:1px solid;" class="cred-border">
      <table width="100%" border="0" cellspacing="0" cellpadding="0">
        ${row('Name', fullName)}
        ${row('Roll Number', rollNo, true)}
        ${row('Branch', branch.toUpperCase())}
        ${row('Email', email)}
      </table>
      ${password ? `
      <div style="margin:4px 12px 12px 12px;padding:14px 16px;border-radius:10px;border:1px dashed;" class="password-bg password-border">
        <div class="password-label" style="font-size:11px;text-transform:uppercase;letter-spacing:1.5px;font-weight:700;margin-bottom:8px;color:#b45309;">Your Login Password</div>
        <div class="password-value" style="font-size:20px;font-weight:700;font-family:'Courier New',Courier,monospace;letter-spacing:2px;word-break:break-all;color:#92400e;">${password}</div>
      </div>` : ''}
    </div>`;
}

// ─── Welcome / Registration Email ─────────────────────────────────────────────

/**
 * Sends welcome account credentials email to a newly registered student.
 */
export async function sendWelcomeEmail({ to, fullName, rollNo, branch, password }: WelcomeEmailParams): Promise<boolean> {
  const emailFrom = process.env.EMAIL_FROM || 'FACES 2026 INVICTUS <noreply@faces2026.com>';
  const subject = `Welcome to FACES 2026 INVICTUS – Your Login Credentials (${rollNo})`;

  const html = emailShell(`
    <p class="body-heading" style="font-size:18px;margin:0 0 4px 0;font-weight:700;">
      Hello, <span style="color:#E99C05;">${fullName}</span>
    </p>
    <p class="body-text" style="font-size:14px;line-height:1.7;margin:12px 0 0 0;">
      Welcome to <strong>FACES 2026 INVICTUS</strong>!
      Your registration is complete. Here are your login credentials — please save them:
    </p>

    ${credentialCard({ fullName, rollNo, branch, email: to, password })}

    <div class="tip-bg" style="padding:14px 16px;border-radius:10px;margin-top:16px;border:1px solid;" class="tip-border">
      <p class="tip-text" style="font-size:13px;margin:0;line-height:1.6;">
        <strong style="color:#E99C05;">How to Login:</strong> Use your <strong>Roll Number</strong> (${rollNo}) and the password shown above.
        Keep this email safe for your records.
      </p>
    </div>
  `);

  const text = `Hello ${fullName},\n\nWelcome to FACES 2026 INVICTUS!\n\nYour login credentials:\n- Name: ${fullName}\n- Roll Number: ${rollNo}\n- Branch: ${branch}\n- Email: ${to}\n- Password: ${password}\n\nLog in using your Roll Number and password.\n\n— FACES 2026 INVICTUS Team`;

  return sendMail({ from: emailFrom, to, subject, html, text });
}

// ─── Registered Events Summary Email ──────────────────────────────────────────

export interface RegisteredEventDetailItem {
  id: string;
  title: string;
  category: string;
  day?: number;
  date?: string;
  time?: string;
  venue?: string;
  teamName?: string;
  teamCode?: string;
  status?: string;
  paymentStatus?: string;
}

export interface RegisteredEventsEmailParams {
  to: string;
  fullName: string;
  rollNo: string;
  branch: string;
  eventsList: RegisteredEventDetailItem[];
}

/**
 * Sends a summary of all events registered by a student.
 */
export async function sendRegisteredEventsEmail({ to, fullName, rollNo, branch, eventsList }: RegisteredEventsEmailParams): Promise<boolean> {
  const emailFrom = process.env.EMAIL_FROM || 'FACES 2026 INVICTUS <noreply@faces2026.com>';
  const subject = `FACES 2026 INVICTUS – Your Registered Events Summary (${rollNo})`;

  const eventsHtml = eventsList.length > 0
    ? eventsList.map((e, idx) => `
        <div style="background-color:#12141c;border:1px solid rgba(233,156,5,0.3);border-radius:12px;padding:16px;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span style="font-size:15px;font-weight:700;color:#ffffff;">${idx + 1}. ${e.title}</span>
            <span style="font-size:11px;font-weight:700;color:#E99C05;text-transform:uppercase;background:rgba(233,156,5,0.15);padding:2px 8px;border-radius:6px;">${e.category}</span>
          </div>
          <table width="100%" border="0" cellspacing="0" cellpadding="4" style="font-size:12px;color:#a1a1aa;">
            ${e.date ? `<tr><td width="30%" style="color:#71717a;">Date & Time:</td><td style="color:#ffffff;font-weight:600;">${e.date} ${e.time ? `(${e.time})` : ''}</td></tr>` : ''}
            ${e.venue ? `<tr><td style="color:#71717a;">Venue:</td><td style="color:#ffffff;font-weight:600;">${e.venue}</td></tr>` : ''}
            ${e.teamName ? `<tr><td style="color:#71717a;">Team:</td><td style="color:#E99C05;font-weight:700;">${e.teamName} ${e.teamCode ? `(Code: ${e.teamCode})` : ''}</td></tr>` : ''}
            ${e.status ? `<tr><td style="color:#71717a;">Status:</td><td style="color:#10b981;font-weight:700;text-transform:uppercase;">${e.status.replace('_', ' ')}</td></tr>` : ''}
          </table>
        </div>
      `).join('')
    : `<div style="padding:20px;text-align:center;color:#71717a;font-size:13px;background-color:#12141c;border-radius:12px;border:1px dashed #27272a;">You have not registered for any events yet. Visit the portal to explore and register!</div>`;

  const html = emailShell(`
    <p class="body-heading" style="font-size:18px;margin:0 0 4px 0;font-weight:700;">
      Hello, <span style="color:#E99C05;">${fullName}</span>
    </p>
    <p class="body-text" style="font-size:14px;line-height:1.7;margin:12px 0 0 0;">
      Here is your official <strong>FACES 2026 INVICTUS</strong> registered events pass & schedule:
    </p>

    <div style="margin:20px 0;">
      <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#71717a;margin-bottom:10px;">
        Student Details: ${fullName} (${rollNo} • ${branch.toUpperCase()})
      </div>
      ${eventsHtml}
    </div>

    <div class="tip-bg" style="padding:14px 16px;border-radius:10px;margin-top:16px;border:1px solid;" class="tip-border">
      <p class="tip-text" style="font-size:13px;margin:0;line-height:1.6;">
        <strong style="color:#E99C05;">Important:</strong> Please present your Roll Number (<strong>${rollNo}</strong>) or this email at the event venue before reporting time.
      </p>
    </div>
  `);

  const text = `Hello ${fullName},\n\nYour FACES 2026 INVICTUS Registered Events Summary:\n\nStudent: ${fullName} (${rollNo})\nTotal Events: ${eventsList.length}\n\n${eventsList.map((e, i) => `${i + 1}. ${e.title} (${e.category}) - Venue: ${e.venue || 'TBA'}`).join('\n')}\n\n— FACES 2026 INVICTUS Team`;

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
