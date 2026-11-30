'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { PageHead } from '@/components/dashboard/ui';
import { api, ApiError } from '@/lib/api';
import { timeAgo } from '@/lib/format';
import type { ListResponse } from '@/lib/models';

type Update = {
  id: string;
  title: string;
  body: string;
  tag?: string;
  reactions?: Record<string, number>;
  created_at?: string;
};

const TAGS = ['update', 'new feature', 'improvement', 'fix', 'announcement'];
const msg = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);

export default function UpdatesPage() {
  const [rows, setRows] = useState<Update[] | null>(null);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', body: '', tag: 'update' });
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await api.get<ListResponse<Update>>('/updates');
      setRows(r.data);
      setError('');
    } catch (e) {
      setRows((x) => x ?? []);
      setError(msg(e, 'Could not load updates.'));
    }
  }, []);
  useEffect(() => void load(), [load]);

  async function publish(e: FormEvent) {
    e.preventDefault();
    if (form.title.trim().length < 2 || form.body.trim().length < 2)
      return setError('Add a title and a short description.');
    setBusy(true);
    setError('');
    try {
      await api.post('/updates', form);
      setForm({ title: '', body: '', tag: 'update' });
      setOpen(false);
      setNote('Published. It shows in the News tab of your chat widget now.');
      await load();
    } catch (err) {
      setError(msg(err, 'Could not publish.'));
    } finally {
      setBusy(false);
    }
  }

  async function remove(u: Update) {
    if (!window.confirm(`Delete "${u.title}"?`)) return;
    try {
      await api.del(`/updates/${u.id}`);
      await load();
    } catch (err) {
      setError(msg(err, 'Could not delete.'));
    }
  }

  return (
    <div className="db-page">
      <PageHead
        title="Updates"
        sub="Product news your visitors see in the News tab of the chat widget."
        action={
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setOpen(true)}>
            New update
          </button>
        }
      />
      {error && (
        <p className="wh-err" role="alert">
          {error}
        </p>
      )}
      {note && (
        <p className="ib-note ok" role="status" onClick={() => setNote('')}>
          {note}
        </p>
      )}
      {rows === null && <span className="db-skel" />}
      {rows?.length === 0 && (
        <div className="wh-empty">
          <h3>No updates yet</h3>
          <p>Tell visitors what you shipped. Short and specific works best.</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setOpen(true)}>
            New update
          </button>
        </div>
      )}
      <div className="wh-list">
        {rows?.map((u) => (
          <article key={u.id} className="wh-card">
            <div className="top">
              <div className="u">
                <strong>{u.title}</strong>
                <small>
                  {u.tag ?? 'update'} · {timeAgo(u.created_at ?? null)}
                </small>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => remove(u)}>
                Delete
              </button>
            </div>
            <p className="st-help" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
              {u.body}
            </p>
            <small className="st-help">
              Reactions:{' '}
              {Object.entries(u.reactions ?? {})
                .map(([k, v]) => `${k} ${v}`)
                .join('   ') || 'none yet'}
            </small>
          </article>
        ))}
      </div>

      {open && (
        <div className="org-modal" role="dialog" aria-label="New update">
          <form onSubmit={publish} className="wh-form ai-form" noValidate>
            <h2>New update</h2>
            <label>
              <span>Title</span>
              <input
                autoFocus
                maxLength={120}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Telegram support is live"
              />
            </label>
            <label>
              <span>Type</span>
              <select value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })}>
                {TAGS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>What changed</span>
              <textarea
                rows={5}
                maxLength={2000}
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                placeholder="Connect a Telegram bot and answer customers from the same inbox."
              />
            </label>
            {error && <p className="wh-err">{error}</p>}
            <div className="row">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setOpen(false);
                  setError('');
                }}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
                {busy ? 'Publishing…' : 'Publish'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
