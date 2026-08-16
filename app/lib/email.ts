import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';
import dns from 'dns';
import { getSmtpSettingsFromDb } from './db';

try {
  if (dns.setDefaultResultOrder) {
    dns.setDefaultResultOrder('ipv4first');
  }
} catch {}

function loadEnvFallback() {
  try {
    const envPath = path.join(process.cwd(), '.env');
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf8');
      content.split('\n').forEach(line => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) return;
        const match = trimmed.match(/^([\w.-]+)\s*=\s*(.*)$/);
        if (match) {
          const key = match[1].trim();
          let value = match[2].trim();
          if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
          }
          if (!process.env[key] || process.env[key] !== value) {
            process.env[key] = value;
          }
        }
      });
    }
  } catch (err: any) {
    console.warn('[Email] ⚠️ Error loading .env fallback:', err?.message || err);
  }
}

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
  loadEnvFallback();
  const dbSettings = await getSmtpSettingsFromDb().catch(() => null);

  const host = (overrideSettings?.smtpHost || dbSettings?.smtpHost || process.env.SMTP_HOST || '').trim();
  const port = Number(overrideSettings?.smtpPort || dbSettings?.smtpPort || process.env.SMTP_PORT || 587);
  const user = (overrideSettings?.smtpUser || dbSettings?.smtpUser || process.env.SMTP_USER || '').trim();
  const pass = (overrideSettings?.smtpPass || dbSettings?.smtpPass || process.env.SMTP_PASS || '').trim();

  if (!host || !user || !pass) {
    console.warn('[Email] ⚠️ getTransporter missing configuration:', {
      hasHost: Boolean(host),
      hasUser: Boolean(user),
      hasPass: Boolean(pass),
      port
    });
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    tls: {
      rejectUnauthorized: false,
      servername: host,
    },
    lookup: (hostname: string, options: any, callback: any) => {
      dns.resolve4(hostname, (err, addresses) => {
        if (!err && addresses && addresses.length > 0) {
          return callback(null, addresses[0], 4);
        }
        if (hostname.includes('hostinger')) {
          console.warn('[Email] ⚠️ DNS lookup failed for hostinger, using fallback IP 172.65.255.143');
          return callback(null, '172.65.255.143', 4);
        }
        dns.lookup(hostname, options, callback);
      });
    },
  } as any);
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

export async function sendWelcomeEmailDetailed(params: WelcomeEmailParams): Promise<{ success: boolean; error?: string }> {
  const dbSettings = await getSmtpSettingsFromDb().catch(() => null);
  const host = (dbSettings?.smtpHost || process.env.SMTP_HOST || '').trim();
  const user = (dbSettings?.smtpUser || process.env.SMTP_USER || '').trim();
  const pass = (dbSettings?.smtpPass || process.env.SMTP_PASS || '').trim();

  if (!host) {
    return { success: false, error: 'SMTP Host is missing. Please save SMTP Host in Admin Settings tab.' };
  }
  if (!user) {
    return { success: false, error: 'SMTP User is missing. Please save SMTP User in Admin Settings tab.' };
  }
  if (!pass) {
    return { success: false, error: 'SMTP Password is missing. Please enter and save your SMTP Password in Admin Settings tab.' };
  }

  const transporter = await getTransporter();
  if (!transporter) {
    return { success: false, error: 'Failed to initialize SMTP transporter. Please check SMTP host/port.' };
  }

  const emailFrom = `FACES 2026 INVICTUS <${user}>`;
  const subject = `Welcome to FACES 2026 INVICTUS – Your Login Credentials (${params.rollNo})`;

  const html = emailShell(`
    <p class="body-heading" style="font-size:18px;margin:0 0 4px 0;font-weight:700;">
      Hello, <span style="color:#E99C05;">${params.fullName}</span>
    </p>
    <p class="body-text" style="font-size:14px;line-height:1.7;margin:12px 0 0 0;">
      Welcome to <strong>FACES 2026 INVICTUS</strong>!
      Your registration is complete. Here are your login credentials — please save them:
    </p>

    ${credentialCard({ fullName: params.fullName, rollNo: params.rollNo, branch: params.branch, email: params.to, password: params.password })}

    <div class="tip-bg" style="padding:14px 16px;border-radius:10px;margin-top:16px;border:1px solid;" class="tip-border">
      <p class="tip-text" style="font-size:13px;margin:0;line-height:1.6;">
        <strong style="color:#E99C05;">How to Login:</strong> Use your <strong>Roll Number</strong> (${params.rollNo}) and the password shown above.
        Keep this email safe for your records.
      </p>
    </div>
  `);

  const text = `Hello ${params.fullName},\n\nWelcome to FACES 2026 INVICTUS!\n\nYour login credentials:\n- Name: ${params.fullName}\n- Roll Number: ${params.rollNo}\n- Branch: ${params.branch}\n- Email: ${params.to}\n- Password: ${params.password}\n\nLog in using your Roll Number and password.\n\n— FACES 2026 INVICTUS Team`;

  try {
    const info = await transporter.sendMail({
      from: emailFrom,
      to: params.to,
      subject,
      text,
      html,
    });
    console.log(`[Email] ✓ Delivered "${subject}" → ${params.to} | MessageId: ${info?.messageId || 'N/A'}`);
    return { success: true };
  } catch (err: any) {
    console.error(`[Email] ✗ Error delivering to ${params.to}:`, err?.message || err);
    return { success: false, error: err.message || 'SMTP Mail Delivery Error' };
  }
}

/**
 * Sends welcome account credentials email to a newly registered student.
 */
export async function sendWelcomeEmail(params: WelcomeEmailParams): Promise<boolean> {
  const result = await sendWelcomeEmailDetailed(params);
  return result.success;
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
  price?: number;
  whatsappLink?: string;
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
  const dbSettings = await getSmtpSettingsFromDb().catch(() => null);
  const emailFrom = dbSettings?.emailFrom || process.env.EMAIL_FROM || (process.env.SMTP_USER ? `FACES 2026 INVICTUS <${process.env.SMTP_USER}>` : 'FACES 2026 INVICTUS <noreply@faces2026.com>');
  const subject = `FACES 2026 INVICTUS – Your Registered Events Summary (${rollNo})`;

  const eventsHtml = eventsList.length > 0
    ? eventsList.map((e, idx) => {
        const isPaid = e.paymentStatus === 'paid';
        return `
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
            <tr>
              <td style="color:#71717a;">Payment:</td>
              <td style="font-weight:700;text-transform:uppercase;color:${isPaid ? '#10b981' : '#f59e0b'};">
                ${isPaid ? 'PAID & CONFIRMED' : 'UNPAID / PENDING'}
              </td>
            </tr>
            ${isPaid && e.whatsappLink ? `
            <tr>
              <td style="color:#71717a;vertical-align:middle;padding-top:8px;">Group Link:</td>
              <td style="padding-top:8px;">
                <a href="${e.whatsappLink}" style="display:inline-block;background-color:#10b981;color:#ffffff;text-decoration:none;font-weight:bold;font-size:11px;padding:6px 12px;border-radius:6px;" target="_blank">
                  💬 Join WhatsApp Group
                </a>
              </td>
            </tr>
            ` : ''}
          </table>
        </div>
      `;
      }).join('')
    : `<div style="padding:20px;text-align:center;color:#71717a;font-size:13px;background-color:#12141c;border-radius:12px;border:1px dashed #27272a;">You have not registered for any events yet. Visit the portal to explore and register!</div>`;

  // Filter paid events to show final receipt invoice
  const paidEvents = eventsList.filter(e => e.paymentStatus === 'paid');
  const hasPaidEvents = paidEvents.length > 0;
  const totalPaidAmount = paidEvents.reduce((sum, e) => sum + (e.price || 150), 0);

  let invoiceHtml = '';
  if (hasPaidEvents) {
    const invoiceRows = paidEvents.map(e => `
      <tr style="border-bottom:1px solid #1e1e2a;">
        <td style="padding:10px 0;color:#ffffff;font-weight:600;">${e.title}</td>
        <td style="padding:10px 0;color:#a1a1aa;text-transform:capitalize;" align="center">${e.teamName ? 'Team Entry' : 'Solo Entry'}</td>
        <td style="padding:10px 0;color:#e99c05;font-weight:700;" align="right">₹${e.price || 150}</td>
      </tr>
    `).join('');

    invoiceHtml = `
      <div style="margin-top:24px;border:1.5px solid rgba(233,156,5,0.4);border-radius:16px;overflow:hidden;background-color:#0d0e15;box-shadow:0 4px 20px rgba(0,0,0,0.25);">
        <div style="background:linear-gradient(135deg, #e99c05 0%, #d48a04 100%);padding:14px 20px;color:#000000;font-weight:900;font-size:13px;text-transform:uppercase;letter-spacing:1.5px;font-family:'Outfit','Helvetica Neue',Helvetica,sans-serif;">
          🧾 Official Payment Receipt & Invoice
        </div>
        <div style="padding:20px;">
          <table width="100%" border="0" cellspacing="0" cellpadding="0" style="font-size:12px;color:#ffffff;border-collapse:collapse;">
            <tr style="color:#71717a;border-bottom:1px solid #27272a;text-transform:uppercase;font-size:10px;font-weight:700;letter-spacing:0.5px;">
              <th align="left" style="padding-bottom:8px;">Registered Event</th>
              <th align="center" style="padding-bottom:8px;width:100px;">Format</th>
              <th align="right" style="padding-bottom:8px;width:80px;">Amount</th>
            </tr>
            ${invoiceRows}
            <tr style="font-weight:800;color:#ffffff;font-size:14px;">
              <td colspan="2" align="left" style="padding-top:16px;color:#ffffff;font-weight:800;">GRAND TOTAL PAID:</td>
              <td align="right" style="padding-top:16px;color:#e99c05;font-weight:900;font-size:16px;">₹${totalPaidAmount}</td>
            </tr>
          </table>
          <div style="margin-top:16px;padding-top:12px;border-top:1px dashed #27272a;font-size:10px;color:#71717a;text-align:center;font-style:italic;">
            Transaction Verified • Status: CONFIRMED & SLOTS ALLOCATED
          </div>
        </div>
      </div>
    `;
  }

  const html = emailShell(`
    <p class="body-heading" style="font-size:18px;margin:0 0 4px 0;font-weight:700;">
      Hello, <span style="color:#E99C05;">${fullName}</span>
    </p>
    <p class="body-text" style="font-size:14px;line-height:1.7;margin:12px 0 0 0;">
      Thank you for registering at <strong>FACES 2026 INVICTUS</strong>. Here is your official pass details and schedule:
    </p>

    <div style="margin:20px 0;">
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#71717a;margin-bottom:12px;">
        Student Details: ${fullName} (${rollNo} • ${branch.toUpperCase()})
      </div>
      ${eventsHtml}
      ${invoiceHtml}
    </div>

    <div class="tip-bg" style="padding:14px 16px;border-radius:10px;margin-top:16px;border:1px solid;" class="tip-border">
      <p class="tip-text" style="font-size:13px;margin:0;line-height:1.6;">
        <strong style="color:#E99C05;">Important Note:</strong> WhatsApp groups are only accessible after successful payment. In case of offline payments, please pay your desk dues to activate benefits. Share your roll number (<strong>${rollNo}</strong>) or this email receipt at the Degree Foyer desk if you have any questions.
      </p>
    </div>
  `);

  const text = `Hello ${fullName},\n\nYour FACES 2026 INVICTUS Registered Events Summary:\n\nStudent: ${fullName} (${rollNo})\nTotal Events: ${eventsList.length}\n\n${eventsList.map((e, i) => `${i + 1}. ${e.title} (${e.category}) - ${e.paymentStatus === 'paid' ? 'PAID' : 'PENDING PAYMENT'} ${e.paymentStatus === 'paid' && e.whatsappLink ? `\nWhatsApp Group: ${e.whatsappLink}` : ''}`).join('\n')}\n\nInvoice Total: ₹${totalPaidAmount}\n\n— FACES 2026 INVICTUS Team`;

  return sendMail({ from: emailFrom, to, subject, html, text });
}

// ─── Internal send helper ─────────────────────────────────────────────────────

async function sendMail(opts: { from?: string; to: string; subject: string; html: string; text: string }): Promise<boolean> {
  const dbSettings = await getSmtpSettingsFromDb().catch(() => null);
  const transporter = await getTransporter();

  if (!transporter) {
    console.warn(`[Email] ⚠️ SMTP not configured — skipping email to ${opts.to} | subject: ${opts.subject}`);
    return false;
  }

  const smtpUser = dbSettings?.smtpUser || process.env.SMTP_USER || 'register@facesinvictus.online';
  let from = `FACES 2026 INVICTUS <${smtpUser}>`;

  try {
    const info = await transporter.sendMail({
      from,
      to:      opts.to,
      subject: opts.subject,
      text:    opts.text,
      html:    opts.html,
    });
    console.log(`[Email] ✓ Delivered "${opts.subject}" → ${opts.to} | MessageId: ${info?.messageId || 'N/A'}`);
    return true;
  } catch (error: any) {
    console.error(`[Email] ✗ Delivery Error for "${opts.subject}" → ${opts.to}:`, error?.message || error);
    return false;
  }
}
