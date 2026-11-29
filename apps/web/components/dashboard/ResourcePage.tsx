'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { api, ApiError } from '@/lib/api';
import { toast } from '@/lib/toast';
import type { ListResponse } from '@/lib/models';
import { Glyph } from '../showcase/ui';
import { ICONS } from '../widget/data';

export type Col<T> = { key: string; label: string; render?: (row: T) => ReactNode };
export type Field = {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'select' | 'email' | 'url';
  options?: { value: string; label: string }[];
  placeholder?: string;
  required?: boolean;
  /** turn the raw input into the value sent to the API (for example "a, b" -> ["a","b"]) */
  parse?: (v: string) => unknown;
};

type Props<T extends { id: string }> = {
  title: string;
  subtitle: string;
  /** collection endpoint, for example /tickets */
  endpoint: string;
  columns: Col<T>[];
  createLabel?: string;
  /** endpoint used for POST when it differs from the list endpoint (for example /invitations) */
  createEndpoint?: string;
  fields?: Field[];
  /** map the form values to the request body */
  toBody?: (values: Record<string, unknown>) => unknown;
  deleteLabel?: string;
  empty?: string;
};

const EMPTY_ART: Record<string, string> = {
  '/conversations': 'chats',
  '/tickets': 'tickets',
  '/contacts': 'contacts',
  '/agents': 'agents',
  '/ai-assistants': 'agents',
  '/api-keys': 'api-keys',
  '/webhooks': 'webhooks',
  '/knowledge-bases': 'knowledge',
};

// One page to list, search, create and delete any collection. Every action goes through lib/api.ts.
export default function ResourcePage<T extends { id: string }>({
  title,
  subtitle,
  endpoint,
  columns,
  createLabel,
  createEndpoint,
  fields,
  toBody,
  deleteLabel,
  empty,
}: Props<T>) {
  const [rows, setRows] = useState<T[] | null>(null);
  const setError = (message: string) => {
    if (message) toast.error(message);
  };
  const error = '';
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [secret, setSecret] = useState<string | null>(null);
  const first = useRef(true);

  const load = useCallback(async () => {
    setError('');
    try {
      const r = await api.get<ListResponse<T>>(
        `${endpoint}${q ? `?q=${encodeURIComponent(q)}` : ''}`
      );
      setRows(r.data);
    } catch (e) {
      setRows([]);
      setError(e instanceof ApiError ? e.message : 'Could not load.');
    }
  }, [endpoint, q]);

  useEffect(() => {
    const t = setTimeout(load, first.current ? 0 : 250);
    first.current = false;
    return () => clearTimeout(t);
  }, [load]);

  async function create(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    const parsed: Record<string, unknown> = {};
    (fields ?? []).forEach((f) => {
      const v = vals[f.key] ?? '';
      if (f.type === 'select' && !v) return;
      parsed[f.key] = f.parse ? f.parse(v) : v;
    });
    try {
      const res = await api.post<{ secret?: string }>(
        createEndpoint ?? endpoint,
        toBody ? toBody(parsed) : parsed
      );
      if (res && typeof res === 'object' && 'secret' in res && res.secret)
        setSecret(String(res.secret));
      setVals({});
      setOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save.');
    } finally {
      setSaving(false);
    }
  }

  async function remove(row: T) {
    if (!window.confirm(`${deleteLabel ?? 'Delete'} this item?`)) return;
    try {
      await api.del(`${endpoint}/${row.id}`);
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not delete.');
    }
  }

  return (
    <div className="db-page">
      <header className="db-ph">
        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        {fields && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setOpen((o) => !o)}
          >
            <Glyph d={ICONS.plus} size={16} />
            {createLabel ?? 'New'}
          </button>
        )}
      </header>

      {secret && (
        <div className="db-note" role="status">
          <strong>Copy this secret now. It will not be shown again.</strong>
          <code>{secret}</code>
          <button type="button" className="db-link" onClick={() => setSecret(null)}>
            Done
          </button>
        </div>
      )}

      {open && fields && (
        <form className="db-form" onSubmit={create}>
          {fields.map((f) => (
            <label key={f.key}>
              <span>{f.label}</span>
              {f.type === 'select' ? (
                <select
                  value={vals[f.key] ?? f.options?.[0]?.value ?? ''}
                  onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })}
                >
                  {f.options?.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : f.type === 'textarea' ? (
                <textarea
                  rows={3}
                  value={vals[f.key] ?? ''}
                  onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })}
                  placeholder={f.placeholder}
                  required={f.required}
                />
              ) : (
                <input
                  type={f.type ?? 'text'}
                  value={vals[f.key] ?? ''}
                  onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })}
                  placeholder={f.placeholder}
                  required={f.required}
                />
              )}
            </label>
          ))}
          <div className="db-form-actions">
            <button type="button" className="db-link" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      )}

      <div className="db-bar">
        <label className="db-search">
          <Glyph d={ICONS.search} size={15} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search"
            aria-label={`Search ${title}`}
          />
        </label>
        <span className="db-count">
          {rows ? `${rows.length} ${rows.length === 1 ? 'item' : 'items'}` : ''}
        </span>
      </div>

      {error && (
        <p className="db-err" role="alert">
          {error}{' '}
          <button type="button" className="db-link" onClick={load}>
            Retry
          </button>
        </p>
      )}

      <div className="db-tablewrap">
        <table className="db-table">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key}>{c.label}</th>
              ))}
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {rows === null &&
              [0, 1, 2].map((i) => (
                <tr key={i} className="sk">
                  <td colSpan={columns.length + 1}>
                    <span className="db-skel" />
                  </td>
                </tr>
              ))}
            {rows?.map((r) => (
              <tr key={r.id}>
                {columns.map((c) => (
                  <td key={c.key}>
                    {c.render ? c.render(r) : String((r as Record<string, unknown>)[c.key] ?? '—')}
                  </td>
                ))}
                <td className="act">
                  <button type="button" className="db-link danger" onClick={() => remove(r)}>
                    {deleteLabel ?? 'Delete'}
                  </button>
                </td>
              </tr>
            ))}
            {rows?.length === 0 && (
              <tr>
                <td colSpan={columns.length + 1} className="db-empty">
                  {EMPTY_ART[endpoint.split('?')[0]] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      className="db-empty-art"
                      src={`/images/dashboard/empty-${EMPTY_ART[endpoint.split('?')[0]]}.png`}
                      alt=""
                      width={220}
                      height={157}
                    />
                  )}
                  {empty ?? 'Nothing here yet.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
