'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { num, pct } from '@/lib/format';
import type { OverviewStats } from '@/lib/models';

export default function AnalyticsPage() {
  const [range, setRange] = useState<'7d' | '30d'>('7d');
  const [s, setS] = useState<OverviewStats | null>(null);

  useEffect(() => {
    let live = true;
    setS(null);
    api
      .get<OverviewStats>(`/analytics/overview?range=${range}`)
      .then((r) => live && setS(r))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [range]);

  const max = s ? Math.max(...s.by_channel.map((c) => c.count)) : 1;
  return (
    <div className="db-page">
      <header className="db-ph">
        <div>
          <h1>Analytics</h1>
          <p>Speed, quality and volume.</p>
        </div>
        <div className="db-seg" role="group" aria-label="Date range">
          {(['7d', '30d'] as const).map((r) => (
            <button key={r} type="button" aria-pressed={range === r} onClick={() => setRange(r)}>
              {r === '7d' ? 'Last 7 days' : 'Last 30 days'}
            </button>
          ))}
        </div>
      </header>
      <div className="db-kpis">
        {s
          ? [
              { l: 'First response time', v: `${s.first_response_seconds}s` },
              { l: 'AI resolution rate', v: pct(s.ai_resolution_rate) },
              { l: 'Handoff rate', v: pct(s.handoff_rate) },
              { l: 'CSAT', v: `${s.csat} / 5` },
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
      <section className="db-card">
        <header>
          <h2>Conversations by channel</h2>
        </header>
        {s && (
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
