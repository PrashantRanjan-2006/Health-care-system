import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (env.smtpHost && env.smtpUser && env.smtpPass) {
    transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: { user: env.smtpUser, pass: env.smtpPass },
    });
  }
  return transporter;
}

export async function sendEmail({ to, subject, text, html }) {
  const mailer = getTransporter();
  if (!mailer) {
    if (env.nodeEnv !== 'test') {
      console.log(`[Email Demo Mode] To: ${to} | Subject: ${subject}`);
    }
    return { delivered: false, mode: 'demo' };
  }

  const info = await mailer.sendMail({
    from: env.emailFrom,
    to,
    subject,
    text,
    html,
  });
  return { delivered: true, messageId: info.messageId };
}
