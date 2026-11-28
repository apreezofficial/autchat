import { AsyncLocalStorage } from 'node:async_hooks';
import { ApiError } from './apiError.js';

type OtpPurpose = 'sign-in' | 'email-verification' | 'forget-password' | 'change-email';
type Message = {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
};

const delivery = new AsyncLocalStorage<{ failed?: ApiError }>();

// Better Auth can log and swallow email callback errors. Preserve them for the caller.
export async function withEmailDelivery<T>(run: () => Promise<T>): Promise<T> {
  const result: { failed?: ApiError } = {};
  const value = await delivery.run(result, run);
  if (result.failed) throw result.failed;
  return value;
}

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!
  );
}

async function sendMail(message: Message, preview: () => void, idempotencyKey?: string) {
  const apiKey = process.env.SENDBYTE_API_KEY?.trim();
  const development = process.env.NODE_ENV === 'development';

  if (!apiKey && development) {
    preview();
    return;
  }

  const from = process.env.EMAIL_FROM?.trim();
  if (!apiKey || !from) {
    throw new ApiError('Email delivery is not configured', 503, 'email_not_configured');
  }

  const { replyTo, ...content } = message;
  const replyAddress =
    replyTo || process.env.EMAIL_REPLY_TO?.trim() || from.match(/<([^<>]+)>$/)?.[1] || from;
  try {
    const response = await fetch('https://api.sendbyte.africa/v1/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        ...(idempotencyKey ? { 'X-SendByte-Idempotency-Key': idempotencyKey } : {}),
      },
      body: JSON.stringify({
        from,
        ...content,
        reply_to: replyAddress,
        tracking: { opens: false, clicks: false },
      }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) {
      const details = (await response.json().catch(() => null)) as {
        error?: { code?: unknown };
      } | null;
      const hint = details?.error?.code;
      console.warn('[Email] SendByte rejected request', {
        status: response.status,
        providerCode:
          typeof hint === 'string' && /^[a-z0-9_]{1,64}$/i.test(hint) ? hint : undefined,
      });
      throw new Error('SendByte rejected the email');
    }
    const result = (await response.json()) as { id?: string };
    if (typeof result?.id !== 'string' || !result.id)
      throw new Error('SendByte did not return an email ID');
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
        'Autchat · This email was sent because a sign-in code was requested.',
      ]
        .filter(Boolean)
        .join('\n\n'),
      html: `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#141415">
  <h1 style="font-size:20px">Your Autchat code</h1>
  <p style="font-size:32px;letter-spacing:6px;font-weight:700">${escapeHtml(otp)}</p>
  <p>This code expires in 5 minutes. If you did not request it, ignore this email.</p>
  ${magicLink ? `<p><a href="${escapeHtml(magicLink)}">Sign in with one click</a></p>` : ''}
  <p>Autchat · This email was sent because a sign-in code was requested.</p>
</div>`,
    },
    () => {
      console.log(`[Email] ${type} code for ${to}: ${otp}`);
      if (magicLink) console.log(`[Email] Magic link for ${to}: ${magicLink}`);
    }
  ).catch((error: ApiError) => {
    const current = delivery.getStore();
    if (!current) throw error;
    current.failed = error;
  });
}

/**
 * Invitation email. Plain text and HTML versions, a clear reason for the message, no urgency
 * language, and a line that explains who sent it. Keep the subject neutral.
 */
export async function sendInvitationEmail(input: {
  id: string;
  to: string;
  workspace: string;
  inviter: string;
  inviterEmail: string;
  note?: string;
  link?: string;
}) {
  const workspace = input.workspace;
  const link = input.link ?? process.env.APP_URL?.trim() ?? 'http://localhost:3000/login';
  const text = [
    `${input.inviter} invited you to join ${workspace} on Autchat.`,
    input.note ? `Their note: ${input.note}` : undefined,
    `Open this link to accept: ${link}`,
    `You can ignore this email if you were not expecting it. The invitation expires in 7 days.`,
    `Questions? Reply to this email and it will reach ${input.inviter}.`,
    'Autchat · You are getting this because someone added your address to a workspace.',
  ]
    .filter(Boolean)
    .join('\n\n');
  const html = `<!doctype html><html><body style="margin:0;background:#f6f5f4;font-family:Arial,Helvetica,sans-serif;color:#141415">
<div style="max-width:520px;margin:0 auto;padding:32px 24px">
  <p style="font-size:14px;margin:0 0 24px;color:#6b6866">Autchat</p>
  <div style="background:#fff;border-radius:16px;padding:28px">
    <h1 style="font-size:20px;margin:0 0 12px">You are invited to ${escapeHtml(workspace)}</h1>
    <p style="font-size:15px;line-height:1.6;margin:0 0 16px">${escapeHtml(input.inviter)} invited you to join this workspace on Autchat, where the team answers customers in one inbox.</p>
    ${input.note ? `<p style="font-size:15px;line-height:1.6;margin:0 0 16px;border-left:3px solid #cbc7c5;padding-left:12px">${escapeHtml(input.note)}</p>` : ''}
    <p style="margin:24px 0"><a href="${escapeHtml(link)}" style="display:inline-block;background:#1d71ea;color:#fff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:600">Accept invitation</a></p>
    <p style="font-size:13px;line-height:1.6;color:#6b6866;margin:0">If the button does not work, copy this link: ${escapeHtml(link)}</p>
  </div>
  <p style="font-size:12px;line-height:1.6;color:#8a8685;margin:20px 4px 0">You are getting this because someone added your email address to a workspace. The invitation expires in 7 days. Reply to this email to reach ${escapeHtml(input.inviter)}. · ${escapeHtml(workspace)}</p>
</div></body></html>`;

  await sendMail(
    {
      to: input.to,
      replyTo: input.inviterEmail,
      subject: `Invitation to join ${workspace}`,
      text,
      html,
    },
    () => {
      console.log(`[Email] Development invitation to ${input.to} for workspace ${workspace}`);
    },
    `workspace-invitation/${input.id}`
  );
}

type Notice = {
  to: string;
  workspace: string;
  subject: string;
  body: string;
  reason: string;
  key: string;
};

async function sendNotice({ to, workspace, subject, body, reason, key }: Notice) {
  const footer = `${workspace} · ${reason}`;
  await sendMail(
    {
      to,
      subject,
      text: `${body}\n\n${footer}`,
      html: `<main><h1>${escapeHtml(subject)}</h1><p>${escapeHtml(body).replace(/\r?\n/g, '<br>')}</p><p>${escapeHtml(footer)}</p></main>`,
    },
    () => console.log(`[Email] Development notice: ${subject}`),
    key
  );
}

export function sendTicketReply(
  to: string,
  workspace: string,
  ticket: { id: string; number: number; message: string }
) {
  return sendNotice({
    to,
    workspace,
    subject: `Ticket #${ticket.number} received`,
    body: ticket.message,
    reason: 'You are receiving this because the team opened a support ticket for your request.',
    key: `ticket-reply/${ticket.id}`,
  });
}

export function sendWebhookFailureEmail(
  to: string,
  workspace: string,
  deliveryId: string,
  recipientId: string
) {
  return sendNotice({
    to,
    workspace,
    subject: 'Webhook delivery report',
    body: 'A webhook delivery reached its retry limit. Review its response in the Webhooks dashboard before retrying.',
    reason: 'You are receiving this because you administer this workspace.',
    key: `webhook-failure/${deliveryId}/${recipientId}`,
  });
}
