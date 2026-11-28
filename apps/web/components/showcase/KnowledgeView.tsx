'use client';

import { useEffect, useRef, useState } from 'react';
import { Seg, Toggle } from './ui';

type Status = 'queued' | 'indexing' | 'ready';
type Source = {
  id: number;
  type: 'URL' | 'File' | 'FAQ';
  name: string;
  status: Status;
  offline: boolean;
  text: string;
};

const START: Source[] = [
  {
    id: 1,
    type: 'URL',
    name: 'acme.com/help',
    status: 'ready',
    offline: true,
    text: 'Refunds are processed within 3 to 5 business days after approval. Shipping to Lagos takes 2 to 4 days.',
  },
  {
    id: 2,
    type: 'File',
    name: 'billing-guide.pdf',
    status: 'ready',
    offline: false,
    text: 'Invoices are issued on the 1st of each month. You can download past invoices from Billing settings.',
  },
  {
    id: 3,
    type: 'FAQ',
    name: 'Account FAQ',
    status: 'ready',
    offline: true,
    text: 'To reset access, request a new sign-in code from the login page. Codes expire after 10 minutes.',
  },
];

const SAMPLE: Record<Source['type'], string> = {
  URL: 'You can change your widget colors and greeting under Widget settings. Changes publish instantly.',
  File: 'Enterprise plans include single sign-on, audit logs and custom usage limits.',
  FAQ: 'Webhooks are signed with HMAC SHA-256 and retried with backoff for up to 12 hours.',
};

export default function KnowledgeView() {
  const [sources, setSources] = useState<Source[]>(START);
  const [type, setType] = useState<Source['type']>('URL');
  const [name, setName] = useState('');
  const [q, setQ] = useState('');
  const [asked, setAsked] = useState('');
  const idRef = useRef(4);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function add() {
    const n = name.trim();
    if (!n) return;
    const id = idRef.current++;
    setSources((s) => [
      ...s,
      { id, type, name: n, status: 'queued', offline: false, text: SAMPLE[type] },
    ]);
    setName('');
    timers.current.push(
      setTimeout(
        () => setSources((s) => s.map((x) => (x.id === id ? { ...x, status: 'indexing' } : x))),
        700
      )
    );
    timers.current.push(
      setTimeout(
        () => setSources((s) => s.map((x) => (x.id === id ? { ...x, status: 'ready' } : x))),
        2200
      )
    );
  }

  const words = asked
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 3);
  const hit = asked
    ? sources
        .filter((s) => s.status === 'ready')
        .map((s) => ({ s, score: words.filter((w) => s.text.toLowerCase().includes(w)).length }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)[0]
    : null;

  return (
    <div className="sc-kb">
      <section aria-label="Sources">
        <h4>Sources</h4>
        <ul className="sc-srcs">
          {sources.map((s) => (
            <li key={s.id}>
              <span className="t">{s.type}</span>
              <span className="n">
                <strong>{s.name}</strong>
                <small className={s.status}>
                  {s.status === 'ready'
                    ? 'Ready'
                    : s.status === 'indexing'
                      ? 'Indexing…'
                      : 'Queued'}
                </small>
              </span>
              <label className="off" title="Include in the offline pack for the mobile app">
                Offline{' '}
                <Toggle
                  label={`Offline pack for ${s.name}`}
                  on={s.offline}
                  onChange={(v) =>
                    setSources((all) => all.map((x) => (x.id === s.id ? { ...x, offline: v } : x)))
                  }
                />
              </label>
            </li>
          ))}
        </ul>
        <form
          className="sc-add"
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <Seg
            label="Source type"
            value={type}
            options={[
              { id: 'URL', label: 'Website' },
              { id: 'File', label: 'File' },
              { id: 'FAQ', label: 'FAQ' },
            ]}
            onChange={setType}
          />
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={
              type === 'URL'
                ? 'https://yoursite.com/help'
                : type === 'File'
                  ? 'policy.pdf'
                  : 'FAQ title'
            }
            aria-label="Source name"
          />
          <button type="submit" className="sc-btn primary" disabled={!name.trim()}>
            Add source
          </button>
        </form>
      </section>
      <section aria-label="Test retrieval">
        <h4>Test what the agent will say</h4>
        <form
          className="sc-add"
          onSubmit={(e) => {
            e.preventDefault();
            setAsked(q.trim());
          }}
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Ask a customer question, e.g. how long do refunds take?"
            aria-label="Test question"
          />
          <button type="submit" className="sc-btn primary" disabled={!q.trim()}>
            Test
          </button>
        </form>
        {asked &&
          (hit ? (
            <div className="sc-ans">
              <small>
                Answer found in <b>{hit.s.name}</b>
              </small>
              <p>{hit.s.text}</p>
            </div>
          ) : (
            <div className="sc-ans none">
              <small>No relevant source</small>
              <p>
                The agent would not guess. It would hand the chat to a teammate and log this as a
                knowledge gap.
              </p>
            </div>
          ))}
        <p className="sc-hint">
          Agents answer only from the sources you allow them, cite where it came from, and escalate
          when nothing matches.
        </p>
      </section>
    </div>
  );
}
