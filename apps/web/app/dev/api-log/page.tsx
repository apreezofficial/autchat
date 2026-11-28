'use client';

import { useEffect, useMemo, useState } from 'react';
import { API_LOG_EVENT, clearLog, readLog, type ApiLogEntry } from '@/lib/apiLog';
import './api-log.css';

const curl = (e: ApiLogEntry) =>
  `curl -X ${e.method} "http://localhost:4000/v1${e.path}${e.query ? `?${e.query}` : ''}" -H "Content-Type: application/json"${e.body !== undefined ? ` -d '${JSON.stringify(e.body)}'` : ''}`;

// For the backend team: every request the web app sends, what it sent, and whether the API answered for real.
export default function ApiLogPage() {
  const [log, setLog] = useState<ApiLogEntry[]>([]);
  const [filter, setFilter] = useState('');
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setLog(readLog());
    sync();
    window.addEventListener(API_LOG_EVENT, sync);
    return () => window.removeEventListener(API_LOG_EVENT, sync);
  }, []);

  const rows = log.filter((e) =>
    `${e.method} ${e.path}`.toLowerCase().includes(filter.toLowerCase())
  );
  const endpoints = useMemo(() => {
    const m = new Map<string, { method: string; path: string; n: number; real: number }>();
    const norm = (path: string) => path.replace(/\/[a-z]{2,4}_[a-z0-9]+(?=\/|$)/g, '/{id}');
    log.forEach((e) => {
      const path = norm(e.path);
      const k = `${e.method} ${path}`;
      const cur = m.get(k) ?? { method: e.method, path, n: 0, real: 0 };
      cur.n++;
      if (!e.bypassed) cur.real++;
      m.set(k, cur);
    });
    return [...m.values()].sort((a, b) => a.path.localeCompare(b.path));
  }, [log]);

  const download = () => {
    const blob = new Blob([JSON.stringify(log, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'autchat-api-log.json';
    a.click();
  };

  return (
    <div className="al">
      <header>
        <div>
          <h1>API call log</h1>
          <p>
            Every request the web app sends. <b>Sample</b> means the API had no endpoint yet (404 or
            unreachable) and the app continued with sample data.
          </p>
        </div>
        <div className="actions">
          <button type="button" onClick={download} disabled={!log.length}>
            Download JSON
          </button>
          <button type="button" onClick={clearLog} disabled={!log.length}>
            Clear
          </button>
        </div>
      </header>

      <section>
        <h2>Endpoints used ({endpoints.length})</h2>
        <table>
          <thead>
            <tr>
              <th>Method</th>
              <th>Path</th>
              <th>Calls</th>
              <th>Backend</th>
            </tr>
          </thead>
          <tbody>
            {endpoints.map((e) => (
              <tr key={e.method + e.path}>
                <td>
                  <span className={`m ${e.method}`}>{e.method}</span>
                </td>
                <td>
                  <code>/v1{e.path}</code>
                </td>
                <td>{e.n}</td>
                <td>
                  {e.real === e.n ? (
                    <span className="ok">implemented</span>
                  ) : e.real ? (
                    'partly'
                  ) : (
                    <span className="todo">to build</span>
                  )}
                </td>
              </tr>
            ))}
            {!endpoints.length && (
              <tr>
                <td colSpan={4} className="empty">
                  No calls yet. Use the app (sign in, onboarding, dashboard) and they appear here.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      <section>
        <div className="bar">
          <h2>Requests ({rows.length})</h2>
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter, e.g. /tickets"
            aria-label="Filter requests"
          />
        </div>
        <ul className="calls">
          {rows.map((e) => (
            <li key={e.id}>
              <button
                type="button"
                onClick={() => setOpen(open === e.id ? null : e.id)}
                aria-expanded={open === e.id}
              >
                <span className={`m ${e.method}`}>{e.method}</span>
                <code>
                  /v1{e.path}
                  {e.query ? `?${e.query}` : ''}
                </code>
                <span
                  className={`s ${e.bypassed ? 'sample' : typeof e.status === 'number' && e.status < 400 ? 'ok' : 'bad'}`}
                >
                  {e.bypassed ? 'sample' : e.status}
                </span>
                <time>
                  {new Date(e.at).toLocaleTimeString()} · {e.ms}ms
                </time>
              </button>
              {open === e.id && (
                <div className="detail">
                  <div>
                    <h3>Request body</h3>
                    <pre>{e.body === undefined ? '(none)' : JSON.stringify(e.body, null, 2)}</pre>
                  </div>
                  <div>
                    <h3>Response {e.bypassed ? '(sample)' : ''}</h3>
                    <pre>{JSON.stringify(e.response, null, 2)}</pre>
                  </div>
                  <button
                    type="button"
                    className="copy"
                    onClick={() => navigator.clipboard?.writeText(curl(e))}
                  >
                    Copy as cURL
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
