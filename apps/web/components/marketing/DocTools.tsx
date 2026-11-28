'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

export type Heading = { id: string; text: string; level: 2 | 3 };
export type DocIndexItem = { title: string; href: string; intro: string; text: string };

/** "On this page" with scroll spy and a copy button. */
export function DocToc({ headings, copy }: { headings: Heading[]; copy: string }) {
  const [active, setActive] = useState(headings[0]?.id ?? '');
  const [done, setDone] = useState(false);
  useEffect(() => {
    const els = headings.map((h) => document.getElementById(h.id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (vis) setActive(vis.target.id);
      },
      { rootMargin: '-90px 0px -65% 0px' }
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [headings]);
  return (
    <aside className="dt-toc" aria-label="On this page">
      {headings.length > 0 && (
        <ul>
          {headings.map((h) => (
            <li
              key={h.id}
              className={`${h.level === 3 ? 'sub ' : ''}${active === h.id ? 'on' : ''}`}
            >
              <a href={`#${h.id}`}>{h.text}</a>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        className="dt-copy"
        onClick={() => {
          void navigator.clipboard?.writeText(copy);
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        }}
      >
        {done ? 'Copied' : 'Copy page'}
      </button>
    </aside>
  );
}

const MODES = [
  { id: 'ask', label: 'Ask a question', hint: 'Ask about the docs or what you want to build' },
  { id: 'find', label: 'Find a page', hint: 'Type a topic, like webhooks or rate limits' },
  { id: 'guide', label: 'Build a custom guide', hint: 'Describe what you want to build' },
] as const;

/** A small docs assistant. It searches the docs locally and links to the best pages. */
export function DocsAgent({ index }: { index: DocIndexItem[] }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<(typeof MODES)[number] | null>(null);
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<DocIndexItem[] | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, []);
  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 150);
  }, [open, mode]);
  useEffect(() => {
    document.body.classList.toggle('dt-open', open);
    return () => document.body.classList.remove('dt-open');
  }, [open]);

  function run(e: React.FormEvent) {
    e.preventDefault();
    const words = q
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 2);
    if (!words.length) return;
    const scored = index
      .map((d) => {
        const hay = `${d.title} ${d.intro} ${d.text}`.toLowerCase();
        const score = words.reduce(
          (n, w) => n + (d.title.toLowerCase().includes(w) ? 5 : 0) + (hay.split(w).length - 1),
          0
        );
        return { d, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((x) => x.d);
    setHits(scored);
  }

  return (
    <>
      <button type="button" className="dt-ask" onClick={() => setOpen(true)}>
        Ask AI
      </button>
      <div
        className={`dt-scrim${open ? ' open' : ''}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <aside
        className={`dt-agent${open ? ' open' : ''}`}
        aria-label="Docs agent"
        aria-hidden={!open}
      >
        <header>
          <strong>Docs agent</strong>
          <button
            type="button"
            aria-label="Start over"
            onClick={() => {
              setMode(null);
              setHits(null);
              setQ('');
            }}
          >
            ↺
          </button>
          <button type="button" aria-label="Close" onClick={() => setOpen(false)}>
            ✕
          </button>
        </header>
        <div className="dt-body">
          {hits === null ? (
            <>
              <h3>{mode ? mode.label : 'What can I help you with?'}</h3>
              {!mode &&
                MODES.map((m) => (
                  <button key={m.id} type="button" className="dt-opt" onClick={() => setMode(m)}>
                    {m.label}
                  </button>
                ))}
            </>
          ) : (
            <>
              <h3>{hits.length ? 'These pages should help' : 'No page matched that'}</h3>
              {hits.map((h) => (
                <Link key={h.href} href={h.href} className="dt-hit" onClick={() => setOpen(false)}>
                  <strong>{h.title}</strong>
                  <span>{h.intro}</span>
                </Link>
              ))}
              {!hits.length && <p>Try fewer words, or ask support from the chat button.</p>}
            </>
          )}
        </div>
        <form onSubmit={run}>
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={mode?.hint ?? 'Ask about docs or what you want to build'}
          />
          <button type="submit" aria-label="Send">
            ↑
          </button>
        </form>
      </aside>
    </>
  );
}
