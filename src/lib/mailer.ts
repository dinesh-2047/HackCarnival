import nodemailer from "nodemailer";

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string | string[];
  subject: string;
  html: string;
}) {
  const transporter = nodemailer.createTransport({
    // Configure based on your email provider (e.g., SMTP, SendGrid, Gmail)
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  return await transporter.sendMail({
    from: `"Hack Carnival" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });
}
