import nodemailer from "nodemailer";

export function isMailerConfigured() {
  const user = process.env.SMTP_USER || process.env.EMAIL_USER;
  const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS;
  return Boolean(user && pass);
}

export async function sendOtpEmail(toEmail, name, otpCode) {
  const user = process.env.SMTP_USER || process.env.EMAIL_USER;
  const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS;

  if (!user || !pass) {
    throw new Error(
      "Email OTP service is not configured yet. Add SMTP_USER and SMTP_PASS (Gmail App Password) to .env, or use Continue with Google."
    );
  }

  const transporter = nodemailer.createTransport({
    service: process.env.SMTP_SERVICE || "gmail",
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: `"MediLook Verification" <${user}>`,
    to: toEmail,
    subject: `${otpCode} is your MediLook verification code`,
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 28px; border: 1px solid #e2e8f0; border-radius: 16px; background: #ffffff;">
        <h2 style="margin: 0 0 8px; color: #0f172a; font-size: 22px;">Verify your MediLook account</h2>
        <p style="margin: 0 0 20px; color: #475569; font-size: 14px; line-height: 1.5;">
          Hi ${name || "there"}, enter this 6-digit verification code to complete your MediLook registration:
        </p>
        <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 18px; text-align: center; margin-bottom: 20px;">
          <span style="font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #047857;">${otpCode}</span>
        </div>
        <p style="margin: 0; color: #64748b; font-size: 12px;">
          This code expires in 10 minutes. If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}
