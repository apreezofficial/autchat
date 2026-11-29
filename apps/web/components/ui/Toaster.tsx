'use client';

import { useSyncExternalStore } from 'react';
import { dismiss, getToasts, subscribeToasts } from '@/lib/toast';
import './toaster.css';

const empty: ReturnType<typeof getToasts> = [];

export default function Toaster() {
  const list = useSyncExternalStore(subscribeToasts, getToasts, () => empty);
  return (
    <div className="toasts" aria-live="polite" aria-atomic="false">
      {list.map((t) => (
        <div
          key={t.id}
          className={`toast ${t.kind}`}
          role={t.kind === 'error' ? 'alert' : 'status'}
        >
          <i aria-hidden="true">{t.kind === 'error' ? '!' : t.kind === 'success' ? '✓' : 'i'}</i>
          <p>{t.message}</p>
          <button type="button" aria-label="Dismiss" onClick={() => dismiss(t.id)}>
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
