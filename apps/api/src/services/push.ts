import * as webpush from 'web-push';
import type { PushSubscription } from 'web-push';

let configured = false;

function configure(): void {
  if (configured) return;
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) {
    throw new Error('VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY are required to send web push');
  }
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT ?? 'mailto:admin@autchat.app',
    publicKey,
    privateKey
  );
  configured = true;
}

export const hasVapidKeys = (): boolean =>
  Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);

export type PushPayload = {
  title: string;
  body: string;
  url?: string;
  tag?: string;
};

export type PushResult = { ok: boolean; expired: boolean };

export async function sendWebPush(
  subscriptionJson: string | null | undefined,
  payload: PushPayload
): Promise<PushResult> {
  if (!subscriptionJson) return { ok: false, expired: false };

  let subscription: PushSubscription;
  try {
    subscription = JSON.parse(subscriptionJson) as PushSubscription;
    if (!subscription.endpoint || !subscription.keys?.p256dh || !subscription.keys?.auth) {
      return { ok: false, expired: false };
    }
  } catch {
    return { ok: false, expired: false };
  }

  configure();
  try {
    await webpush.sendNotification(subscription, JSON.stringify(payload));
    return { ok: true, expired: false };
  } catch (error) {
    const status = (error as { statusCode?: number }).statusCode;
    if (status === 404 || status === 410) return { ok: false, expired: true };
    throw error;
  }
}
