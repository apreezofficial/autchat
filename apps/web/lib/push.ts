'use client';

import { api } from './api';

// Browser notifications and web push. Permission must be requested from a user gesture (a button click).
export type NotifyStatus = 'unsupported' | 'default' | 'granted' | 'denied';
const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

export function notifyStatus(): NotifyStatus {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission as NotifyStatus;
}

function keyBytes(base64: string) {
  const pad = '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

/** Asks for permission, then registers this device with the backend (POST /me/devices). */
export async function enableNotifications(): Promise<NotifyStatus> {
  if (notifyStatus() === 'unsupported') return 'unsupported';
  const result = (await Notification.requestPermission()) as NotifyStatus;
  if (result !== 'granted') return result;

  let subscription: PushSubscriptionJSON | null = null;
  try {
    const reg = await navigator.serviceWorker.ready;
    if (VAPID && 'pushManager' in reg) {
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: keyBytes(VAPID),
        }));
      subscription = sub.toJSON();
    }
  } catch {
    /* push is optional; local notifications still work */
  }

  try {
    await api.post('/me/devices', { platform: 'web', permission: 'granted', subscription });
  } catch {
    /* the app keeps working without the backend */
  }
  return 'granted';
}

export async function disableNotifications() {
  try {
    const reg = await navigator.serviceWorker.ready;
    await (await reg.pushManager.getSubscription())?.unsubscribe();
    await api.del('/me/devices/current');
  } catch {
    /* ignore */
  }
}

/** Shows a notification on this device right now, so people can see what to expect. */
export async function sendTestNotification() {
  const reg = await navigator.serviceWorker.ready;
  await reg.showNotification('autchat', {
    body: 'This is how new customer messages will appear.',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: 'autchat-test',
    data: { url: '/dashboard/inbox' },
  });
}
