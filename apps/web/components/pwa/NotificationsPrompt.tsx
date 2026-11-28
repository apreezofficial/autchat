'use client';

import { useEffect, useState } from 'react';
import { enableNotifications, notifyStatus, type NotifyStatus } from '@/lib/push';
import { Glyph } from '../showcase/ui';

const KEY = 'autchat_notif_dismissed';
const BELL = 'M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7z M10 20a2 2 0 0 0 4 0';

// Asks, once and politely, whether to turn on browser notifications. Hidden when already decided.
export default function NotificationsPrompt() {
  const [status, setStatus] = useState<NotifyStatus | null>(null);
  const [hidden, setHidden] = useState(true);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setStatus(notifyStatus());
    setHidden(localStorage.getItem(KEY) === '1');
  }, []);

  if (status !== 'default' || hidden) {
    return done ? (
      <div className="db-note ok" role="status">
        Notifications are on. We’ll alert you when a customer writes.
      </div>
    ) : null;
  }

  async function turnOn() {
    const r = await enableNotifications();
    setStatus(r);
    if (r === 'granted') setDone(true);
  }

  return (
    <div className="db-ask" role="region" aria-label="Notifications">
      <span className="ic">
        <Glyph d={BELL} size={20} />
      </span>
      <span className="t">
        <strong>Never miss a customer message</strong>
        <small>Get a notification when someone writes or a ticket is assigned to you.</small>
      </span>
      <button type="button" className="btn btn-primary btn-sm" onClick={turnOn}>
        Turn on
      </button>
      <button
        type="button"
        className="db-link"
        onClick={() => {
          localStorage.setItem(KEY, '1');
          setHidden(true);
        }}
      >
        Not now
      </button>
    </div>
  );
}
