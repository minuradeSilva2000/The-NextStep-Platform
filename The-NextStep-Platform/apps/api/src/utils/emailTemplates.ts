/**
 * Email templates for NextStep Platform.
 * All styles are inline — required for email client compatibility.
 */

const PRIMARY = '#4F46E5'; // indigo-600
const DARK = '#1E1B4B'; // indigo-950
const LIGHT = '#F5F3FF'; // indigo-50
const TEXT = '#374151'; // gray-700
const MUTED = '#6B7280'; // gray-500
const WHITE = '#FFFFFF';

const base = (content: string, previewText = '') => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>NextStep Platform</title>
  <!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
</head>
<body style="margin:0;padding:0;background-color:#F9FAFB;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <!-- Preview text (hidden) -->
  <div style="display:none;max-height:0;overflow:hidden;color:#F9FAFB;">${previewText}</div>

  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#F9FAFB;padding:40px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <!-- Header -->
        <tr>
          <td style="background-color:${DARK};padding:28px 40px;border-radius:12px 12px 0 0;text-align:center;">
            <span style="color:${WHITE};font-size:22px;font-weight:700;letter-spacing:-0.5px;">
              Next<span style="color:#818CF8;">Step</span>
            </span>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="background-color:${WHITE};padding:40px;border-left:1px solid #E5E7EB;border-right:1px solid #E5E7EB;">
            ${content}
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background-color:#F3F4F6;padding:24px 40px;border-radius:0 0 12px 12px;border:1px solid #E5E7EB;border-top:none;text-align:center;">
            <p style="margin:0;font-size:12px;color:${MUTED};line-height:1.6;">
              © ${new Date().getFullYear()} NextStep Platform. All rights reserved.<br/>
              You received this email because you have an account on NextStep.
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>
`;

const btn = (href: string, label: string) => `
  <table cellpadding="0" cellspacing="0" style="margin:28px 0;">
    <tr>
      <td style="background-color:${PRIMARY};border-radius:8px;padding:14px 28px;">
        <a href="${href}" style="color:${WHITE};text-decoration:none;font-size:15px;font-weight:600;display:inline-block;">${label}</a>
      </td>
    </tr>
  </table>
`;

const greeting = (name: string) =>
  `<p style="margin:0 0 16px;font-size:22px;font-weight:700;color:${DARK};">Hi ${name} 👋</p>`;

const paragraph = (text: string) =>
  `<p style="margin:0 0 16px;font-size:15px;color:${TEXT};line-height:1.7;">${text}</p>`;

const divider = () => `<hr style="border:none;border-top:1px solid #E5E7EB;margin:24px 0;" />`;

const badge = (label: string, color: string, bg: string) =>
  `<span style="display:inline-block;padding:4px 12px;border-radius:9999px;font-size:13px;font-weight:600;color:${color};background-color:${bg};">${label}</span>`;

const infoBox = (content: string) =>
  `<div style="background-color:${LIGHT};border-left:4px solid ${PRIMARY};border-radius:0 8px 8px 0;padding:16px 20px;margin:20px 0;">
    <p style="margin:0;font-size:14px;color:${TEXT};line-height:1.6;">${content}</p>
  </div>`;

const fallbackLink = (href: string) =>
  `<p style="margin:8px 0 0;font-size:12px;color:${MUTED};">Or copy this link: <span style="color:${PRIMARY};">${href}</span></p>`;

// ─── Templates ───────────────────────────────────────────────────────────────

/**
 * Sent after registration — contains a 6-digit OTP.
 */
export const emailVerificationTemplate = (name: string, otp: string): string =>
  base(
    `
    ${greeting(name)}
    ${paragraph('Welcome to <strong>NextStep Platform</strong>! Please verify your email address to activate your account.')}
    <p style="margin:24px 0 8px;font-size:14px;font-weight:600;color:${MUTED};text-transform:uppercase;letter-spacing:1px;">Your verification code</p>
    <div style="background-color:${LIGHT};border-radius:12px;padding:24px;text-align:center;letter-spacing:12px;font-size:36px;font-weight:700;color:${PRIMARY};">
      ${otp}
    </div>
    ${infoBox('This code expires in <strong>10 minutes</strong>. Do not share it with anyone.')}
    ${paragraph(`If you didn't create an account, you can safely ignore this email.`)}
    `,
    `Your NextStep verification code is ${otp}`
  );

/**
 * Sent when a user requests a password reset.
 */
export const passwordResetTemplate = (
  name: string,
  resetLink: string,
  expiresIn = '30 minutes'
): string =>
  base(
    `
    ${greeting(name)}
    ${paragraph('We received a request to reset your NextStep password. Click the button below to choose a new password.')}
    ${btn(resetLink, 'Reset Password')}
    ${fallbackLink(resetLink)}
    ${infoBox(`This link expires in <strong>${expiresIn}</strong>. If you didn't request a password reset, no action is required.`)}
    `,
    'Reset your NextStep password'
  );

/**
 * Sent to a job seeker when their application is received.
 */
export const applicationReceivedTemplate = (
  name: string,
  jobTitle: string,
  company: string
): string =>
  base(
    `
    ${greeting(name)}
    ${paragraph(`Your application for <strong>${jobTitle}</strong> at <strong>${company}</strong> has been successfully submitted.`)}
    ${divider()}
    <table cellpadding="0" cellspacing="0" width="100%" style="margin:8px 0;">
      <tr>
        <td style="padding:8px 0;font-size:14px;color:${MUTED};width:40%;">Position</td>
        <td style="padding:8px 0;font-size:14px;font-weight:600;color:${DARK};">${jobTitle}</td>
      </tr>
      <tr>
        <td style="padding:8px 0;font-size:14px;color:${MUTED};">Company</td>
        <td style="padding:8px 0;font-size:14px;font-weight:600;color:${DARK};">${company}</td>
      </tr>
      <tr>
        <td style="padding:8px 0;font-size:14px;color:${MUTED};">Status</td>
        <td style="padding:8px 0;">${badge('Under Review', PRIMARY, LIGHT)}</td>
      </tr>
    </table>
    ${divider()}
    ${paragraph("We'll notify you by email whenever your application status changes. Good luck!")}
    `,
    `Application received for ${jobTitle} at ${company}`
  );

/**
 * Sent when an application status changes.
 */
export type ApplicationStatus = 'shortlisted' | 'interview' | 'accepted' | 'rejected' | 'withdrawn';

const STATUS_STYLE: Record<
  ApplicationStatus,
  { label: string; color: string; bg: string; message: string }
> = {
  shortlisted: {
    label: 'Shortlisted',
    color: '#1D4ED8',
    bg: '#DBEAFE',
    message:
      "Great news — you've been shortlisted! The employer will contact you to discuss next steps.",
  },
  interview: {
    label: 'Interview Scheduled',
    color: '#6D28D9',
    bg: '#EDE9FE',
    message: 'Congratulations! The employer would like to schedule an interview with you.',
  },
  accepted: {
    label: 'Accepted',
    color: '#065F46',
    bg: '#D1FAE5',
    message:
      "Congratulations — you've been accepted! The employer will reach out shortly with details.",
  },
  rejected: {
    label: 'Not Selected',
    color: '#9F1239',
    bg: '#FFE4E6',
    message:
      "Unfortunately you weren't selected for this role. Keep applying — the right opportunity is out there!",
  },
  withdrawn: {
    label: 'Withdrawn',
    color: '#374151',
    bg: '#F3F4F6',
    message: 'Your application has been withdrawn as requested.',
  },
};

export const applicationStatusTemplate = (
  name: string,
  jobTitle: string,
  company: string,
  status: ApplicationStatus,
  customMessage?: string
): string => {
  const s = STATUS_STYLE[status];
  return base(
    `
    ${greeting(name)}
    ${paragraph(`There's an update on your application for <strong>${jobTitle}</strong> at <strong>${company}</strong>.`)}
    <div style="text-align:center;margin:24px 0;">
      ${badge(s.label, s.color, s.bg)}
    </div>
    ${infoBox(customMessage || s.message)}
    ${divider()}
    ${paragraph('Log in to your NextStep dashboard to view full details.')}
    `,
    `Application update: ${s.label} — ${jobTitle}`
  );
};

/**
 * Sent after a new user registers (welcome, no OTP).
 */
export const welcomeTemplate = (
  name: string,
  role: 'jobseeker' | 'employer' | 'freelancer'
): string => {
  const roleMessages: Record<typeof role, string> = {
    jobseeker: 'Browse thousands of job listings, upload your CV, and apply with one click.',
    employer: 'Post job listings, manage applications, and find the right talent fast.',
    freelancer: 'Showcase your skills, bid on projects, and grow your freelance career.',
  };
  return base(
    `
    ${greeting(name)}
    ${paragraph("Your <strong>NextStep Platform</strong> account is ready. Here's what you can do:")}
    ${infoBox(roleMessages[role])}
    ${btn('http://localhost:3000/dashboard', 'Go to Dashboard')}
    ${divider()}
    ${paragraph("If you have any questions, just reply to this email — we're always happy to help.")}
    `,
    'Welcome to NextStep Platform!'
  );
};
