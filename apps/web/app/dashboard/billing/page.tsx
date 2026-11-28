'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { num, timeAgo } from '@/lib/format';
import type { BillingInfo } from '@/lib/models';

function Meter({ label, used, limit }: { label: string; used: number; limit: number }) {
  const p = Math.min(100, (used / limit) * 100);
  return (
    <div className="db-meter">
      <div>
        <strong>{label}</strong>
        <span>
          {num(used)} of {num(limit)}
        </span>
      </div>
      <div className="bar">
        <i style={{ width: `${p}%` }} />
      </div>
    </div>
  );
}

export default function BillingPage() {
  const [b, setB] = useState<BillingInfo | null>(null);
  useEffect(() => {
    api
      .get<BillingInfo>('/billing')
      .then(setB)
      .catch(() => undefined);
  }, []);
  return (
    <div className="db-page">
      <header className="db-ph">
        <div>
          <h1>Billing</h1>
          <p>Plan and usage.</p>
        </div>
      </header>
      {!b ? (
        <span className="db-skel" />
      ) : (
        <section className="db-card">
          <header>
            <h2>{b.plan[0].toUpperCase() + b.plan.slice(1)} plan</h2>
            <span className="db-count">{b.renews_at ? `Renews ${timeAgo(b.renews_at)}` : ''}</span>
          </header>
          <Meter label="Seats" used={b.seats_used} limit={b.seats_limit} />
          <Meter label="Messages" used={b.messages_used} limit={b.messages_limit} />
          <Meter label="AI tokens" used={b.ai_tokens_used} limit={b.ai_tokens_limit} />
        </section>
      )}
    </div>
  );
}
