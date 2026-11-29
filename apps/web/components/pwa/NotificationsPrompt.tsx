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
  const [error, setError] = useState('');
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
    setError('');
    try {
      const result = await enableNotifications();
      setStatus(result);
      if (result === 'granted') setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not enable notifications.');
    }
  }

  return (
    <div className="db-ask" role="region" aria-label="Notifications">
      <span className="ic">
        <Glyph d={BELL} size={20} />
      </span>
      <span className="t">
        <strong>Never miss a customer message</strong>
        <small role={error ? 'alert' : undefined}>
          {error || 'Get a notification when a customer sends a message.'}
        </small>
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
