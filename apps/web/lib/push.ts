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

  if (!VAPID || !('serviceWorker' in navigator) || !('PushManager' in window)) {
    throw new Error('Web push is not configured for this app.');
  }
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg?.active) throw new Error('The app is still getting ready. Reload and try again.');
  const existing = await reg.pushManager.getSubscription();
  const sub =
    existing ??
    (await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: keyBytes(VAPID),
    }));
  try {
    await api.post('/me/devices', { platform: 'web', subscription: sub.toJSON() });
  } catch (error) {
    if (!existing) await sub.unsubscribe().catch(() => undefined);
    throw error;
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

/** Sends a real push from the API through the browser's push service. */
export async function sendTestNotification() {
  const { sent } = await api.post<{ sent: number }>('/push/test', {});
  if (!sent) throw new Error('No push service accepted the test. Enable notifications again.');
}
