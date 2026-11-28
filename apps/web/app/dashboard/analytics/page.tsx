'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { num, pct } from '@/lib/format';
import type { OverviewStats } from '@/lib/models';

export default function AnalyticsPage() {
  const [range, setRange] = useState<OverviewStats['range']>('7d');
  const [s, setS] = useState<OverviewStats | null>(null);

  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let live = true;
    setS(null);
    setError(false);
    api
      .get<OverviewStats>(`/analytics/overview?range=${range}`)
      .then((r) => live && setS(r))
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [range, retry]);

  const max = s ? Math.max(...s.by_channel.map((c) => c.count)) : 1;
  return (
    <div className="db-page">
      <header className="db-ph">
        <div>
          <h1>Analytics</h1>
          <p>Speed, quality and volume.</p>
        </div>
        <div className="db-seg" role="group" aria-label="Date range">
          {(['24h', '7d', '14d', '30d'] as const).map((r) => (
            <button key={r} type="button" aria-pressed={range === r} onClick={() => setRange(r)}>
              {r}
            </button>
          ))}
        </div>
      </header>
      {error && (
        <p role="alert">
          Could not load analytics.{' '}
          <button type="button" onClick={() => setRetry((value) => value + 1)}>
            Retry
          </button>
        </p>
      )}
      {!error && (
        <div className="db-kpis">
          {s
            ? [
                {
                  l: 'First response time',
                  v: s.first_response_seconds === null ? '—' : `${s.first_response_seconds}s`,
                },
                {
                  l: 'AI resolution rate',
                  v: s.ai_resolution_rate === null ? '—' : pct(s.ai_resolution_rate),
                },
                { l: 'Handoff rate', v: s.handoff_rate === null ? '—' : pct(s.handoff_rate) },
                { l: 'CSAT', v: s.csat === null ? '—' : `${s.csat} / 5` },
              ].map((k) => (
                <div key={k.l}>
                  <small>{k.l}</small>
                  <strong>{k.v}</strong>
                </div>
              ))
            : [0, 1, 2, 3].map((i) => (
                <div key={i}>
                  <span className="db-skel" />
                </div>
              ))}
        </div>
      )}
      <section className="db-card">
        <header>
          <h2>Conversations by channel</h2>
        </header>
        {s?.by_channel.length === 0 && <p className="db-empty">No conversations in this period.</p>}
        {!!s?.by_channel.length && (
          <ul className="db-bars">
            {s.by_channel.map((c) => (
              <li key={c.channel}>
                <span>{c.channel}</span>
                <i style={{ width: `${(c.count / max) * 100}%` }} />
                <b>{num(c.count)}</b>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
