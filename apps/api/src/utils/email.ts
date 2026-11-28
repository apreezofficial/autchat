import { Resend } from 'resend';

const from = process.env.EMAIL_FROM ?? 'Autchat <onboarding@resend.dev>';

type OtpPurpose = 'sign-in' | 'email-verification' | 'forget-password' | 'change-email';

export async function sendOtpEmail(
  to: string,
  otp: string,
  type: OtpPurpose,
  magicLink?: string
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[Email] ${type} code for ${to}: ${otp}`);
      if (magicLink) console.log(`[Email] Magic link for ${to}: ${magicLink}`);
      return;
    }
    throw new Error('RESEND_API_KEY is not set');
  }

  const resend = new Resend(apiKey);
  await resend.emails.send({
    from,
    to,
    subject: `Your Autchat code: ${otp}`,
    text: [
      `Your Autchat sign-in code is ${otp}.`,
      'It expires in 5 minutes. If you did not request it, you can ignore this email.',
      magicLink ? `Or open this link: ${magicLink}` : '',
    ]
      .filter(Boolean)
      .join('\n\n'),
    html: `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#141415">
  <h1 style="font-size:20px">Your Autchat code</h1>
  <p style="font-size:32px;letter-spacing:6px;font-weight:700">${otp}</p>
  <p>This code expires in 5 minutes. If you did not request it, ignore this email.</p>
  ${magicLink ? `<p><a href="${magicLink}">Sign in with one click</a></p>` : ''}
</div>`,
  });
}
