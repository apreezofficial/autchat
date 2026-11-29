'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import Chip from '@/components/dashboard/Chip';
import { PageHead } from '@/components/dashboard/ui';
import { api, ApiError } from '@/lib/api';
import { timeAgo } from '@/lib/format';
import type { ChannelConnection, ListResponse } from '@/lib/models';

type Card = {
  type: string;
  label: string;
  color: string;
  blurb: string;
  live?: { href: string; cta: string };
};

// Only the web chat widget receives real messages today. The others can be requested so we know what to build first.
const CARDS: Card[] = [
  {
    type: 'web',
    label: 'Web chat',
    color: '#1d71ea',
    blurb: 'The chat widget on your website, with AI replies and handoff to your team.',
    live: { href: '/dashboard/widget', cta: 'Set up the widget' },
  },
  {
    type: 'whatsapp',
    label: 'WhatsApp',
    color: '#1f9d55',
    blurb: 'Answer customers on WhatsApp from the same inbox.',
  },
  {
    type: 'telegram',
    label: 'Telegram',
    color: '#2a8fd6',
    blurb: 'Connect a Telegram bot and reply from the inbox.',
  },
  {
    type: 'email',
    label: 'Email',
    color: '#141415',
    blurb: 'Turn incoming email into conversations and tickets.',
  },
  {
    type: 'messenger',
    label: 'Messenger',
    color: '#7a4fe0',
    blurb: 'Reply to Facebook Messenger chats.',
  },
  {
    type: 'instagram',
    label: 'Instagram',
    color: '#d94821',
    blurb: 'Reply to Instagram direct messages.',
  },
  { type: 'sms', label: 'SMS', color: '#6b6866', blurb: 'Text customers and read their replies.' },
];

const msg = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);

export default function ChannelsPage() {
  const [rows, setRows] = useState<ChannelConnection[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    try {
      const r = await api.get<ListResponse<ChannelConnection>>('/channels?limit=100');
      setRows(r.data);
      setError('');
    } catch (e) {
      setRows((x) => x ?? []);
      setError(msg(e, 'Could not load channels.'));
    }
  }, []);
  useEffect(() => void load(), [load]);

  const requested = (type: string) => rows?.some((r) => r.type === type) ?? false;

  async function request(c: Card) {
    setBusy(c.type);
    setError('');
    try {
      await api.post('/channels', { type: c.type, name: `${c.label} (requested)` });
      await load();
    } catch (e) {
      setError(msg(e, `Could not save your request for ${c.label}.`));
    } finally {
      setBusy('');
    }
  }

  async function remove(r: ChannelConnection) {
    if (!window.confirm(`Remove ${r.name}?`)) return;
    try {
      await api.del(`/channels/${r.id}`);
      await load();
    } catch (e) {
      setError(msg(e, 'Could not remove it.'));
    }
  }

  return (
    <div className="db-page">
      <PageHead title="Channels" sub="Connect where your customers already talk to you." />
      {error && (
        <p className="wh-err" role="alert">
          {error}
        </p>
      )}
      <div className="ch-grid">
        {CARDS.map((c) => (
          <article key={c.type} className="ch-card">
            <div className="head">
              <span className="mark" style={{ background: c.color }}>
                {c.label[0]}
              </span>
              <h3>{c.label}</h3>
            </div>
            <p>{c.blurb}</p>
            <div className="foot">
              {c.live ? (
                <>
                  <span className="db-chip good">Live</span>
                  <Link href={c.live.href} className="btn btn-secondary btn-sm">
                    {c.live.cta}
                  </Link>
                </>
              ) : (
                <>
                  <span className="db-chip warn">Coming soon</span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={requested(c.type) || busy === c.type}
                    onClick={() => request(c)}
                  >
                    {requested(c.type)
                      ? 'Requested'
                      : busy === c.type
                        ? 'Saving…'
                        : 'Request access'}
                  </button>
                </>
              )}
            </div>
          </article>
        ))}
      </div>

      <h2 className="st-h2">Your channels</h2>
      {rows === null && <span className="db-skel" />}
      {rows?.length === 0 && (
        <p className="st-help">
          Nothing here yet. Request a channel above and it will show up here.
        </p>
      )}
      {rows && rows.length > 0 && (
        <div className="db-card">
          <table className="db-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Channel</th>
                <th>Status</th>
                <th>Last event</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <strong>{r.name}</strong>
                  </td>
                  <td>{r.type}</td>
                  <td>
                    <Chip value={r.status} />
                  </td>
                  <td>{timeAgo(r.last_event_at)}</td>
                  <td className="act">
                    <button type="button" className="db-link danger" onClick={() => remove(r)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="st-help" style={{ marginTop: 14 }}>
        Requested channels are saved to your workspace but do not send or receive messages until the
        connector is released.
      </p>
    </div>
  );
}
