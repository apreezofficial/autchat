'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { num, timeAgo } from '@/lib/format';
import type { BillingInfo } from '@/lib/models';

function Meter({ label, used, limit }: { label: string; used: number; limit: number | null }) {
  const p = limit ? Math.min(100, (used / limit) * 100) : 0;
  return (
    <div className="db-meter">
      <div>
        <strong>{label}</strong>
        <span>{limit === null ? num(used) : `${num(used)} of ${num(limit)}`}</span>
      </div>
      <div className="bar">
        <i style={{ width: `${p}%` }} />
      </div>
    </div>
  );
}

export default function BillingPage() {
  const [b, setB] = useState<BillingInfo | null>(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    setError(false);
    api
      .get<BillingInfo>('/billing')
      .then(setB)
      .catch(() => setError(true));
  }, [retry]);
  return (
    <div className="db-page">
      <header className="db-ph">
        <div>
          <h1>Billing</h1>
          <p>Plan and usage.</p>
        </div>
      </header>
      {error ? (
        <p role="alert">
          Could not load billing.{' '}
          <button type="button" onClick={() => setRetry((n) => n + 1)}>
            Retry
          </button>
        </p>
      ) : !b ? (
        <span className="db-skel" />
      ) : (
        <section className="db-card">
          <header>
            <h2>{b.plan[0].toUpperCase() + b.plan.slice(1)} plan</h2>
            <span className="db-count">{b.renews_at ? `Renews ${timeAgo(b.renews_at)}` : ''}</span>
          </header>
          <Meter label="Seats" used={b.seats_used} limit={b.seats_limit} />
          <Meter label="Conversations" used={b.conversations_total} limit={null} />
          {b.add_ons.length ? (
            <ul>
              {b.add_ons.map((item) => (
                <li key={item.id}>
                  {item.name} × {item.quantity}
                </li>
              ))}
            </ul>
          ) : (
            <p className="db-empty">No active add-ons.</p>
          )}
        </section>
      )}
    </div>
  );
}
