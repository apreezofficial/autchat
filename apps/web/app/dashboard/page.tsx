'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Chip from '@/components/dashboard/Chip';
import { api } from '@/lib/api';
import { num, pct, timeAgo } from '@/lib/format';
import type { Conversation, ListResponse, OverviewStats } from '@/lib/models';

export default function Overview() {
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [gs, setGs] = useState(true);
  const [range, setRange] = useState('7d');
  const [convs, setConvs] = useState<Conversation[] | null>(null);

  useEffect(() => {
    api
      .get<OverviewStats>(`/analytics/overview?range=${range}`)
      .then(setStats)
      .catch(() => setStats(null));
    api
      .get<ListResponse<Conversation>>('/conversations?limit=5')
      .then((r) => setConvs(r.data.slice(0, 5)))
      .catch(() => setConvs([]));
  }, [range]);

  const kpis = stats
    ? [
        { l: 'Conversations', v: num(stats.conversations) },
        {
          l: 'First response',
          v: stats.first_response_seconds === null ? '—' : `${stats.first_response_seconds}s`,
        },
        {
          l: 'AI resolution',
          v: stats.ai_resolution_rate === null ? '—' : pct(stats.ai_resolution_rate),
        },
        { l: 'Open tickets', v: String(stats.open_tickets) },
        { l: 'Handoff rate', v: stats.handoff_rate === null ? '—' : pct(stats.handoff_rate) },
        { l: 'Satisfaction', v: stats.csat === null ? '—' : `${stats.csat} / 5` },
      ]
    : [];
  const steps = [
    { t: 'Create your workspace', done: true, href: '/dashboard/settings' },
    { t: 'Install the chat widget', done: false, href: '/dashboard/channels' },
    { t: 'Add knowledge for your AI assistant', done: false, href: '/dashboard/knowledge' },
    { t: 'Invite a teammate', done: false, href: '/dashboard/team' },
  ];

  return (
    <div className="db-page">
      <header className="db-ph">
        <div>
          <h1>Home</h1>
        </div>
      </header>
      {gs && (
        <>
          <div className="db-sec" style={{ marginTop: 0 }}>
            <h2>Get started</h2>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setGs(false)}>
              Dismiss
            </button>
          </div>
          <div className="gs">
            <ol>
              {steps.map((x, i) => (
                <li key={x.t} className={x.done ? 'done' : ''}>
                  <i>{x.done ? '✓' : i + 1}</i>
                  <Link href={x.href}>{x.t}</Link>
                </li>
              ))}
            </ol>
            <div className="art">
              <Link href="/developers/quickstarts">
                <b>Quickstart</b>Put the widget on your site in minutes
              </Link>
              <Link href="/dashboard/ai-assistant">
                <b>Set up an AI assistant</b>Tone, speed and what it can do
              </Link>
            </div>
          </div>
        </>
      )}
      <div className="db-sec">
        <h2>Activity</h2>
        <div className="seg" role="tablist">
          {['24h', '7d', '14d', '30d'].map((r) => (
            <button
              key={r}
              type="button"
              className={r === range ? 'on' : ''}
              onClick={() => setRange(r)}
            >
              {r}
            </button>
          ))}
        </div>
      </div>
      <div className="sg">
        {stats
          ? kpis.map((k) => (
              <div key={k.l}>
                <small>{k.l}</small>
                <strong>{k.v}</strong>
              </div>
            ))
          : [0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i}>
                <span className="db-skel" />
              </div>
            ))}
      </div>
      <div className="db-sec">
        <h2>Jump in</h2>
      </div>
      <div className="qa">
        <Link href="/dashboard/inbox">
          <b>Open the inbox</b>
          <span>Reply to customers and see what AI handled.</span>
        </Link>
        <Link href="/dashboard/ai-assistant">
          <b>Tune your AI assistant</b>
          <span>Change tone, response time and handoff rules.</span>
        </Link>
        <Link href="/dashboard/knowledge">
          <b>Teach it your business</b>
          <span>Add articles and documents it can answer from.</span>
        </Link>
        <Link href="/dashboard/webhooks">
          <b>Connect your systems</b>
          <span>Send events to your own backend with webhooks.</span>
        </Link>
      </div>
      <div className="db-sec">
        <h2>Recent conversations</h2>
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
