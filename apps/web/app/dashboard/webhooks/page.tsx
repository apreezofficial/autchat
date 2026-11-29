'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Chip from '@/components/dashboard/Chip';
import { Box, Copy, PageHead, Toggle } from '@/components/dashboard/ui';
import { api, ApiError } from '@/lib/api';
import { timeAgo } from '@/lib/format';
import type { ListResponse, Webhook } from '@/lib/models';

const EVENTS: [string, string][] = [
  ['message.created', 'A message is added to a conversation'],
  ['conversation.created', 'A new conversation starts'],
  ['conversation.takeover', 'A teammate takes over from the AI'],
  ['ticket.created', 'A ticket is created'],
  ['contact.created', 'A new contact is saved'],
  ['contact.merged', 'Two contacts are merged'],
  ['feedback.created', 'A visitor sends feedback'],
  ['agent.published', 'An AI assistant version is published'],
];

type Delivery = {
  id: string;
  event_id: string;
  status: string;
  attempts: number;
  next_attempt_at: string;
  last_response: string | null;
};

const msg = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);

export default function WebhooksPage() {
  const [hooks, setHooks] = useState<Webhook[] | null>(null);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [url, setUrl] = useState('');
  const [picked, setPicked] = useState<string[]>(['message.created', 'ticket.created']);
  const [busy, setBusy] = useState(false);
  const [secret, setSecret] = useState<{ url: string; value: string } | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [deliveries, setDeliveries] = useState<Delivery[] | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await api.get<ListResponse<Webhook>>('/webhooks?limit=100');
      setHooks(r.data);
      setError('');
    } catch (e) {
      setHooks((h) => h ?? []);
      setError(msg(e, 'Could not load webhooks.'));
    }
  }, []);
  useEffect(() => void load(), [load]);

  const loadDeliveries = useCallback(async (id: string) => {
    try {
      const r = await api.get<ListResponse<Delivery>>(`/webhooks/${id}/deliveries`);
      setDeliveries(r.data);
    } catch (e) {
      setDeliveries([]);
      setError(msg(e, 'Could not load deliveries.'));
    }
  }, []);
  useEffect(() => {
    if (!open) return;
    setDeliveries(null);
    void loadDeliveries(open);
    const t = setInterval(() => loadDeliveries(open), 5000);
    return () => clearInterval(t);
  }, [open, loadDeliveries]);

  const toggleEvent = (e: string) =>
    setPicked((p) => (p.includes(e) ? p.filter((x) => x !== e) : [...p, e]));

  async function create(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!/^https:\/\/.+\..+/.test(url.trim()))
      return setError('Enter a public HTTPS address, like https://example.com/hooks.');
    if (!picked.length) return setError('Choose at least one event.');
    setBusy(true);
    try {
      const r = await api.post<Webhook & { secret: string }>('/webhooks', {
        url: url.trim(),
        events: picked,
      });
      setSecret({ url: r.url, value: r.secret });
      setAdding(false);
      setUrl('');
      await load();
    } catch (err) {
      setError(msg(err, 'Could not create the endpoint.'));
    } finally {
      setBusy(false);
    }
  }

  async function setActive(h: Webhook, active: boolean) {
    setHooks((cur) => cur?.map((x) => (x.id === h.id ? { ...x, active } : x)) ?? cur);
    try {
      await api.patch(`/webhooks/${h.id}`, { active });
    } catch (err) {
      setError(msg(err, 'Could not update the endpoint.'));
      await load();
    }
  }

  async function remove(h: Webhook) {
    if (!window.confirm(`Delete ${h.url}? Deliveries to it stop immediately.`)) return;
    try {
      await api.del(`/webhooks/${h.id}`);
      if (open === h.id) setOpen(null);
      await load();
    } catch (err) {
      setError(msg(err, 'Could not delete the endpoint.'));
    }
  }

  async function retry(hookId: string, id: string) {
    try {
      await api.post(`/webhooks/${hookId}/deliveries/${id}/retry`);
      await loadDeliveries(hookId);
    } catch (err) {
      setError(msg(err, 'Could not retry.'));
    }
  }

  return (
    <div className="db-page">
      <PageHead
        title="Webhooks"
        sub="Signed events sent to your own systems, with automatic retries."
        action={
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setAdding(true)}>
            Add endpoint
          </button>
        }
      />
      {error && (
        <p className="wh-err" role="alert">
          {error}
        </p>
      )}

      {secret && (
        <Box title="Copy your signing secret now" aside={<Copy text={secret.value} />}>
          <p className="st-help">
            This is the only time the secret for <b>{secret.url}</b> is shown. Use it to verify the{' '}
            <code>X-Signature</code> header on every request.
          </p>
          <code className="st-field">{secret.value}</code>
          <div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSecret(null)}
            >
              I saved it
            </button>
          </div>
        </Box>
      )}

      {hooks === null && <span className="db-skel" />}
      {hooks?.length === 0 && (
        <div className="wh-empty">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/dashboard/empty-webhooks.png" alt="" width={200} height={143} />
          <h3>No endpoints yet</h3>
          <p>Add an HTTPS address and choose the events you want sent to it.</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setAdding(true)}>
            Add endpoint
          </button>
        </div>
      )}

      <div className="wh-list">
        {hooks?.map((h) => (
          <article key={h.id} className="wh-card">
            <div className="top">
              <div className="u">
                <strong>{h.url}</strong>
                <small>
                  Secret ends in {h.secret_last4} · last delivery {timeAgo(h.last_delivery_at)}
                  {h.failure_count > 0 ? ` · ${h.failure_count} failed` : ''}
                </small>
              </div>
              <Toggle
                on={h.active}
                onChange={(v) => setActive(h, v)}
                label={h.active ? 'Active' : 'Paused'}
              />
            </div>
            <div className="ev">
              {h.events.map((e) => (
                <span key={e} className="wh-ev">
                  {e}
                </span>
              ))}
            </div>
            <div className="acts">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setOpen(open === h.id ? null : h.id)}
              >
                {open === h.id ? 'Hide deliveries' : 'View deliveries'}
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => remove(h)}>
                Delete
              </button>
            </div>
            {open === h.id && (
              <div className="dl">
                {deliveries === null && <span className="db-skel" />}
                {deliveries?.length === 0 && <p className="st-help">No deliveries yet.</p>}
                {deliveries && deliveries.length > 0 && (
                  <table>
                    <thead>
                      <tr>
                        <th>Event</th>
                        <th>Status</th>
                        <th>Tries</th>
                        <th>Response</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {deliveries.map((d) => (
                        <tr key={d.id}>
                          <td>{d.event_id.slice(0, 12)}</td>
                          <td>
                            <Chip value={d.status} />
                          </td>
                          <td>{d.attempts}</td>
                          <td>{d.last_response ?? '—'}</td>
                          <td>
                            {d.status !== 'delivered' && (
                              <button
                                type="button"
                                className="db-link"
                                onClick={() => retry(h.id, d.id)}
                              >
                                Retry
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </article>
        ))}
      </div>

      {adding && (
        <div className="org-modal" role="dialog" aria-label="Add endpoint">
          <form onSubmit={create} className="wh-form" noValidate>
            <h2>Add an endpoint</h2>
            <p>We send a signed POST request to this address when the events you choose happen.</p>
            <input
              autoFocus
              type="url"
              placeholder="https://example.com/hooks/autchat"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              aria-label="Endpoint URL"
            />
            <div className="evs">
              {EVENTS.map(([id, desc]) => (
                <label key={id}>
                  <input
                    type="checkbox"
                    checked={picked.includes(id)}
                    onChange={() => toggleEvent(id)}
                  />
                  <span>
                    <b>{id}</b>
                    <small>{desc}</small>
                  </span>
                </label>
              ))}
            </div>
            {error && <p className="wh-err">{error}</p>}
            <div className="row">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setAdding(false);
                  setError('');
                }}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
                {busy ? 'Creating…' : 'Create endpoint'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
