'use client';

import { useCallback, useEffect, useState } from 'react';
import { PageHead } from '@/components/dashboard/ui';
import { api, ApiError } from '@/lib/api';
import { timeAgo } from '@/lib/format';
import type { ListResponse } from '@/lib/models';

type Idea = {
  id: string;
  title: string;
  body?: string;
  votes?: number;
  status?: 'open' | 'planned' | 'shipped';
  created_at?: string;
};

const STATUSES: Idea['status'][] = ['open', 'planned', 'shipped'];
const msg = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);

export default function FeedbackPage() {
  const [rows, setRows] = useState<Idea[] | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const r = await api.get<ListResponse<Idea>>('/feedback');
      setRows(r.data);
      setError('');
    } catch (e) {
      setRows((x) => x ?? []);
      setError(msg(e, 'Could not load ideas.'));
    }
  }, []);
  useEffect(() => {
    void load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [load]);

  async function setStatus(i: Idea, status: string) {
    setRows(
      (cur) =>
        cur?.map((x) => (x.id === i.id ? { ...x, status: status as Idea['status'] } : x)) ?? cur
    );
    try {
      await api.patch(`/feedback/${i.id}`, { status });
    } catch (e) {
      setError(msg(e, 'Could not change the status.'));
      await load();
    }
  }

  async function remove(i: Idea) {
    if (!window.confirm(`Delete "${i.title}"?`)) return;
    try {
      await api.del(`/feedback/${i.id}`);
      await load();
    } catch (e) {
      setError(msg(e, 'Could not delete.'));
    }
  }

  return (
    <div className="db-page">
      <PageHead
        title="Ideas"
        sub="What visitors suggest in the Ideas tab of your chat widget. Mark what is planned or shipped."
      />
      {error && (
        <p className="wh-err" role="alert">
          {error}
        </p>
      )}
      {rows === null && <span className="db-skel" />}
      {rows?.length === 0 && (
        <div className="wh-empty">
          <h3>No ideas yet</h3>
          <p>When a visitor suggests something in your chat widget, it lands here.</p>
        </div>
      )}
      <div className="wh-list">
        {rows?.map((i) => (
          <article key={i.id} className="wh-card">
            <div className="top">
              <div className="u">
                <strong>{i.title}</strong>
                <small>
                  {i.votes ?? 0} votes · {timeAgo(i.created_at ?? null)}
                </small>
              </div>
              <div className="acts">
                <select
                  className="st-input"
                  aria-label="Status"
                  value={i.status ?? 'open'}
                  onChange={(e) => setStatus(i, e.target.value)}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => remove(i)}
                >
                  Delete
                </button>
              </div>
            </div>
            {i.body && (
              <p className="st-help" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                {i.body}
              </p>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
