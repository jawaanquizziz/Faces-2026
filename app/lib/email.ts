import nodemailer from 'nodemailer';

const smtpHost = process.env.SMTP_HOST || '';
const smtpPort = Number(process.env.SMTP_PORT || 587);
const smtpUser = process.env.SMTP_USER || '';
const smtpPass = process.env.SMTP_PASS || '';
const emailFrom = process.env.EMAIL_FROM || 'FACES 2026 Festival <noreply@faces2026.com>';

export const isMailerConfigured = Boolean(smtpHost && smtpUser && smtpPass);

const transporter = isMailerConfigured
  ? nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    })
  : null;

export interface WelcomeEmailParams {
  to: string;
  fullName: string;
  rollNo: string;
  branch: string;
  password: string;
}

export async function sendWelcomeEmail({ to, fullName, rollNo, branch, password }: WelcomeEmailParams): Promise<boolean> {
  const subject = `Welcome to FACES 2026 - Account Credentials`;
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; background-color: #07080a; color: #ffffff; padding: 30px; border-radius: 16px;">
      <h2 style="color: #E99C05; text-transform: uppercase; margin-bottom: 5px;">FACES 2026 Festival</h2>
      <p style="color: #a1a1aa; font-size: 14px;">Registration Confirmation & Account Credentials</p>
      <hr style="border: 0; border-top: 1px solid #27272a; margin: 20px 0;" />
      <p>Hello <strong>${fullName}</strong>,</p>
      <p>Your registration for FACES 2026 student portal was successful! Below are your login credentials:</p>
      
      <div style="background-color: #121318; border: 1px solid #E99C05; border-radius: 12px; padding: 20px; margin: 20px 0;">
        <p style="margin: 5px 0;"><strong>Full Name:</strong> ${fullName}</p>
        <p style="margin: 5px 0;"><strong>Roll Number:</strong> ${rollNo}</p>
        <p style="margin: 5px 0;"><strong>Branch:</strong> ${branch}</p>
        <p style="margin: 5px 0;"><strong>Email:</strong> ${to}</p>
        <p style="margin: 15px 0 5px 0; color: #E99C05;"><strong>Your Generated Password:</strong></p>
        <div style="font-size: 20px; font-weight: bold; font-family: monospace; color: #E99C05; background: #000; padding: 10px; border-radius: 8px; display: inline-block;">
          ${password}
        </div>
      </div>

      <p style="color: #a1a1aa; font-size: 12px; margin-top: 20px;">
        Please save your password safely. You can log in using your Roll Number (${rollNo}) and Password.
      </p>
    </div>
  `;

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
      html: htmlContent,
    });
    console.log(`[Email Service Success] Welcome email sent to ${to}`);
    return true;
  } catch (error) {
    console.error(`[Email Service Error] Failed to send welcome email to ${to}:`, error);
    return false;
  }
}
