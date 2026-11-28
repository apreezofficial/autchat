'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Chip from '@/components/dashboard/Chip';
import { api } from '@/lib/api';
import { num, pct, timeAgo } from '@/lib/format';
import type { Conversation, ListResponse, OverviewStats } from '@/lib/models';

export default function Overview() {
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [convs, setConvs] = useState<Conversation[] | null>(null);

  useEffect(() => {
    api
      .get<OverviewStats>('/analytics/overview?range=7d')
      .then(setStats)
      .catch(() => setStats(null));
    api
      .get<ListResponse<Conversation>>('/conversations?limit=5')
      .then((r) => setConvs(r.data.slice(0, 5)))
      .catch(() => setConvs([]));
  }, []);

  const kpis = stats
    ? [
        { l: 'Conversations', v: num(stats.conversations), n: 'last 7 days' },
        { l: 'First response', v: `${stats.first_response_seconds}s`, n: 'AI and humans' },
        { l: 'AI resolution', v: pct(stats.ai_resolution_rate), n: 'resolved without handoff' },
        { l: 'Open tickets', v: String(stats.open_tickets), n: 'need attention' },
      ]
    : [];

  return (
    <div className="db-page">
      <header className="db-ph">
        <div>
          <h1>Overview</h1>
          <p>How support is going this week.</p>
        </div>
      </header>
      <div className="db-kpis">
        {stats
          ? kpis.map((k) => (
              <div key={k.l}>
                <small>{k.l}</small>
                <strong>{k.v}</strong>
                <em>{k.n}</em>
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
          <h2>Recent conversations</h2>
          <Link href="/dashboard/inbox" className="db-link">
            Open inbox
          </Link>
        </header>
        {convs === null ? (
          <span className="db-skel" />
        ) : convs.length === 0 ? (
          <p className="db-empty">No conversations yet.</p>
        ) : (
          <ul className="db-list">
            {convs.map((c) => (
              <li key={c.id}>
                <span className="av">{c.contact_name[0]}</span>
                <span className="b">
                  <strong>{c.contact_name}</strong>
                  <small>{c.last_message}</small>
                </span>
                <Chip value={c.status} />
                <time>{timeAgo(c.last_message_at)}</time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
