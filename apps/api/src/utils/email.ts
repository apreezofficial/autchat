import { Resend } from 'resend';
import { ApiError } from './apiError.js';

type OtpPurpose = 'sign-in' | 'email-verification' | 'forget-password' | 'change-email';
type Message = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
};

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!
  );
}

async function sendMail(message: Message, preview: () => void, idempotencyKey?: string) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const development = process.env.NODE_ENV === 'development';

  if (!apiKey && development) {
    preview();
    return;
  }

  const from =
    process.env.EMAIL_FROM?.trim() || (development ? 'Autchat <onboarding@resend.dev>' : undefined);
  if (!apiKey || !from)
    throw new ApiError('Email delivery is not configured', 503, 'email_not_configured');

  try {
    const result = await new Resend(apiKey).emails.send(
      { from, ...message },
      idempotencyKey ? { idempotencyKey } : undefined
    );
    if (result.error || !result.data?.id) throw new Error('Resend did not accept the email');
  } catch {
    throw new ApiError('Could not send email. Please try again.', 502, 'email_delivery_failed');
  }
}

export async function sendOtpEmail(
  to: string,
  otp: string,
  type: OtpPurpose,
  magicLink?: string
): Promise<void> {
  await sendMail(
    {
      to,
      subject: 'Your Autchat sign-in code',
      text: [
        `Your Autchat sign-in code is ${otp}.`,
        'It expires in 5 minutes. If you did not request it, you can ignore this email.',
        magicLink && `Or open this link: ${magicLink}`,
      ]
        .filter(Boolean)
        .join('\n\n'),
      html: `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#141415">
  <h1 style="font-size:20px">Your Autchat code</h1>
  <p style="font-size:32px;letter-spacing:6px;font-weight:700">${escapeHtml(otp)}</p>
  <p>This code expires in 5 minutes. If you did not request it, ignore this email.</p>
  ${magicLink ? `<p><a href="${escapeHtml(magicLink)}">Sign in with one click</a></p>` : ''}
</div>`,
    },
    () => {
      console.log(`[Email] ${type} code for ${to}: ${otp}`);
      if (magicLink) console.log(`[Email] Magic link for ${to}: ${magicLink}`);
    }
  );
}

export async function sendInvitationEmail(input: {
  id: string;
  to: string;
  workspace: string;
  inviter: string;
  inviterEmail: string;
  note?: string;
}) {
  await sendMail(
    {
      to: input.to,
      replyTo: input.inviterEmail,
      subject: 'You have an Autchat workspace invitation',
      text: [
        `${input.inviter} invited you to ${input.workspace} on Autchat.`,
        input.note,
        'Reply to this email to coordinate access with the workspace administrator.',
      ]
        .filter(Boolean)
        .join('\n\n'),
    },
    () => {
      console.log(`[Email] Development invitation to ${input.to} for workspace ${input.workspace}`);
    },
    `workspace-invitation/${input.id}`
  );
}
