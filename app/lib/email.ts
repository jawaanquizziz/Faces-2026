import nodemailer from 'nodemailer';

export interface WelcomeEmailParams {
  to: string;
  fullName: string;
  rollNo: string;
  branch: string;
  password: string;
}

/**
 * Returns a nodemailer transporter using current environment variables.
 * Creates transporter dynamically to support runtime env changes.
 */
export function getTransporter(overrideSettings?: {
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPass?: string;
}) {
  const host = overrideSettings?.smtpHost || process.env.SMTP_HOST || '';
  const port = Number(overrideSettings?.smtpPort || process.env.SMTP_PORT || 587);
  const user = overrideSettings?.smtpUser || process.env.SMTP_USER || '';
  const pass = overrideSettings?.smtpPass || process.env.SMTP_PASS || '';

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
    tls: {
      rejectUnauthorized: process.env.NODE_ENV === 'production',
    },
  });
}

export function isMailerConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

/**
 * Sends welcome account credentials email to newly registered student.
 */
export async function sendWelcomeEmail({ to, fullName, rollNo, branch, password }: WelcomeEmailParams): Promise<boolean> {
  const emailFrom = process.env.EMAIL_FROM || 'FACES 2026 Festival <noreply@faces2026.com>';
  const subject = `Welcome to FACES 2026 - Your Account Credentials (${rollNo})`;

  const textContent = `Hello ${fullName},

Welcome to FACES 2026 Festival! Your student profile registration was successful.

Here are your account login credentials:
- Full Name: ${fullName}
- Roll Number: ${rollNo}
- Branch: ${branch}
- Email: ${to}
- Password: ${password}

Log in to the portal using your Roll Number (${rollNo}) and Password.

Best regards,
FACES 2026 Festival Team`;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Welcome to FACES 2026</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #050608; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #ffffff;">
      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #050608; padding: 40px 10px;">
        <tr>
          <td align="center">
            <table width="100%" max-width="600" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #0c0d12; border: 1px solid rgba(233, 156, 5, 0.3); border-radius: 16px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.8);">
              
              <!-- Header -->
              <tr>
                <td style="background: linear-gradient(135deg, #181920 0%, #0c0d12 100%); padding: 30px 40px; border-bottom: 2px solid #E99C05; text-align: center;">
                  <h1 style="color: #E99C05; font-size: 28px; font-weight: 800; text-transform: uppercase; letter-spacing: 2px; margin: 0;">FACES 2026</h1>
                  <p style="color: #a1a1aa; font-size: 13px; margin: 6px 0 0 0; text-transform: uppercase; letter-spacing: 1px;">Annual College Festival • Account Registration</p>
                </td>
              </tr>

              <!-- Body -->
              <tr>
                <td style="padding: 35px 40px;">
                  <p style="font-size: 16px; color: #e4e4e7; margin-top: 0;">Hello <strong style="color: #ffffff;">${fullName}</strong>,</p>
                  <p style="font-size: 14px; color: #a1a1aa; line-height: 1.6;">
                    Welcome to the official portal for <strong>FACES 2026</strong>! Your registration was completed successfully. Below are your login credentials for accessing the festival events portal:
                  </p>

                  <!-- Credentials Box -->
                  <div style="background-color: #12141c; border: 1px solid rgba(233, 156, 5, 0.4); border-radius: 12px; padding: 24px; margin: 24px 0;">
                    <table width="100%" border="0" cellspacing="0" cellpadding="6">
                      <tr>
                        <td width="35%" style="font-size: 13px; color: #71717a; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Full Name</td>
                        <td style="font-size: 14px; color: #ffffff; font-weight: 600;">${fullName}</td>
                      </tr>
                      <tr>
                        <td style="font-size: 13px; color: #71717a; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Roll Number</td>
                        <td style="font-size: 14px; color: #E99C05; font-weight: 700;">${rollNo}</td>
                      </tr>
                      <tr>
                        <td style="font-size: 13px; color: #71717a; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Branch</td>
                        <td style="font-size: 14px; color: #ffffff;">${branch}</td>
                      </tr>
                      <tr>
                        <td style="font-size: 13px; color: #71717a; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Email</td>
                        <td style="font-size: 14px; color: #ffffff;">${to}</td>
                      </tr>
                    </table>

                    <div style="margin-top: 20px; padding-top: 16px; border-top: 1px dashed rgba(255,255,255,0.1);">
                      <div style="font-size: 12px; color: #E99C05; text-transform: uppercase; letter-spacing: 1px; font-weight: 700; margin-bottom: 8px;">
                        Generated Account Password
                      </div>
                      <div style="font-size: 22px; font-weight: 700; font-family: 'Courier New', Courier, monospace; color: #ffffff; background: #07080a; padding: 12px 16px; border-radius: 8px; border: 1px solid rgba(233, 156, 5, 0.5); display: inline-block; letter-spacing: 1px;">
                        ${password}
                      </div>
                    </div>
                  </div>

                  <p style="font-size: 13px; color: #a1a1aa; line-height: 1.5;">
                    💡 <strong>Tip:</strong> Keep these credentials safe. You can log in at any time using your <strong>Roll Number (${rollNo})</strong> and password.
                  </p>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background-color: #07080a; padding: 20px 40px; border-top: 1px solid #181920; text-align: center;">
                  <p style="color: #52525b; font-size: 12px; margin: 0;">
                    FACES 2026 Student Portal • Automated Notification System
                  </p>
                </td>
              </tr>

            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const transporter = getTransporter();

  if (!transporter) {
    console.log(`[Email Service Notice] SMTP not configured. Welcome email payload for ${to}:`, {
      fullName,
      rollNo,
      password
    });
    return false;
  }

  try {
    await transporter.sendMail({
      from: emailFrom,
      to,
      subject,
      text: textContent,
      html: htmlContent,
    });
    console.log(`[Email Service Success] Welcome email successfully sent to ${to}`);
    return true;
  } catch (error) {
    console.error(`[Email Service Error] Failed to send welcome email to ${to}:`, error);
    return false;
  }
}
