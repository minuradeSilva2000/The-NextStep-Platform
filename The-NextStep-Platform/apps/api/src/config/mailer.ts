import nodemailer from 'nodemailer';
import { env } from './env.js';

/**
 * Gmail SMTP transporter.
 * SMTP_USER  → your Gmail address (e.g. yourapp@gmail.com)
 * SMTP_PASS  → Gmail App Password (not your login password)
 *              Generate at: Google Account → Security → 2-Step Verification → App passwords
 */
export const transporter = nodemailer.createTransport({
  service: 'gmail', // resolves to smtp.gmail.com:465 (SSL) automatically
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

/** Call once at server startup to confirm Gmail credentials are valid. */
export const verifyMailer = async (): Promise<void> => {
  await transporter.verify();
  console.log(`[mailer] Gmail SMTP ready — sending as ${env.SMTP_USER}`);
};

export interface MailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export const sendMail = async (options: MailOptions): Promise<void> => {
  await transporter.sendMail({
    from: `"NextStep Platform" <${env.SMTP_USER}>`,
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
  });
};
