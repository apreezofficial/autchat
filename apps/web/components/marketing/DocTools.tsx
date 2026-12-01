'use client';

import Link from 'next/link';
import { apiBase } from '@/lib/api';
import { Markdown } from '@/lib/markdown';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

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

type Turn = {
  role: 'user' | 'assistant';
  content: string;
  sources?: { title: string; href: string }[];
  failed?: boolean;
};

const SUGGESTIONS = [
  'How do I verify a webhook signature?',
  'How do I put the chat widget on my site?',
  'What are the rate limits?',
  'How does the API authenticate requests?',
];

const stop = new Set([
  'the',
  'and',
  'for',
  'how',
  'what',
  'does',
  'can',
  'with',
  'you',
  'are',
  'this',
  'that',
  'from',
  'into',
  'your',
]);

/** Picks the pages most likely to answer the question. They go to the AI as its only source of facts. */
function rank(index: DocIndexItem[], question: string) {
  const words = question
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 2 && !stop.has(w));
  if (!words.length) return [];
  return index
    .map((d) => {
      const title = d.title.toLowerCase();
      const hay = `${d.title} ${d.intro} ${d.text}`.toLowerCase();
      const score = words.reduce(
        (n, w) => n + (title.includes(w) ? 6 : 0) + Math.min(hay.split(w).length - 1, 8),
        0
      );
      return { d, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((x) => x.d);
}

/** "Ask the docs": a small assistant that answers from the documentation pages, powered by Groq on our API. */
export function DocsAgent({ index }: { index: DocIndexItem[] }) {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const input = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, []);
  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 160);
  }, [open]);
  useEffect(() => {
    document.body.classList.toggle('dt-open', open);
    return () => document.body.classList.remove('dt-open');
  }, [open]);
  useEffect(() => {
    const el = end.current?.parentElement;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [turns, busy]);

  async function ask(text: string) {
    const question = text.trim();
    if (question.length < 2 || busy) return;
    setQ('');
    const history = turns
      .filter((t) => !t.failed)
      .map((t) => ({ role: t.role, content: t.content }));
    setTurns((t) => [...t, { role: 'user', content: question }]);
    setBusy(true);
    const found = rank(
      index,
      `${history.filter((h) => h.role === 'user').slice(-1)[0]?.content ?? ''} ${question}`
    );
    try {
      const res = await fetch(`${apiBase}/docs/ask`, {
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(30_000),
        body: JSON.stringify({
          question,
          history: history.slice(-6),
          sources: found.map((d) => ({
            title: d.title,
            href: d.href,
            text: d.text.slice(0, 2800),
          })),
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        answer?: string;
        sources?: { title: string; href: string }[];
        error?: { message?: string };
      } | null;
      if (!res.ok || !data?.answer) throw new Error(data?.error?.message ?? 'No answer');
      setTurns((t) => [...t, { role: 'assistant', content: data.answer!, sources: data.sources }]);
    } catch (err) {
      // The AI is down or busy. Still help: show the pages that matched.
      setTurns((t) => [
        ...t,
        {
          role: 'assistant',
          failed: true,
          content: found.length
            ? `${err instanceof Error && err.message !== 'No answer' ? err.message : 'The assistant is unavailable right now.'} These pages may have what you need:`
            : 'I could not find a page for that, and the assistant is unavailable right now. Try different words or contact support.',
          sources: found.map((d) => ({ title: d.title, href: d.href })),
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function copy(i: number, text: string) {
    void navigator.clipboard?.writeText(text);
    setCopied(i);
    setTimeout(() => setCopied(null), 1400);
  }

  return (
    <>
      <button
        type="button"
        className="dt-ask"
        onClick={() => setOpen(true)}
        aria-keyshortcuts="Control+K Meta+K"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" />
        </svg>
        Ask AI
        <kbd>Ctrl K</kbd>
      </button>
      {mounted &&
        createPortal(
          <>
            <div
              className={`dt-scrim${open ? ' open' : ''}`}
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <aside
              className={`dt-agent${open ? ' open' : ''}`}
              aria-label="Ask the docs"
              aria-hidden={!open}
            >
              <header>
                <span className="dt-mark" aria-hidden="true">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" />
                  </svg>
                </span>
                <div className="t">
                  <strong>Ask the docs</strong>
                  <small>Answers come from these pages</small>
                </div>
                {turns.length > 0 && (
                  <button
                    type="button"
                    className="dt-ic"
                    aria-label="Clear conversation"
                    title="Clear conversation"
                    onClick={() => setTurns([])}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
                    </svg>
                  </button>
                )}
                <button
                  type="button"
                  className="dt-ic"
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </button>
              </header>

              <div className="dt-body" aria-live="polite">
                {turns.length === 0 && (
                  <div className="dt-welcome">
                    <h3>What do you want to build?</h3>
                    <p>
                      Ask about the API, webhooks, the widget or billing. I answer from the docs and
                      link the pages.
                    </p>
                    <div className="dt-chips">
                      {SUGGESTIONS.map((s) => (
                        <button key={s} type="button" onClick={() => ask(s)}>
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {turns.map((t, i) => (
                  <div key={i} className={`dt-turn ${t.role}${t.failed ? ' failed' : ''}`}>
                    <div className="dt-bubble">
                      {t.role === 'user' ? t.content : <Markdown text={t.content} />}
                    </div>
                    {t.role === 'assistant' && !t.failed && (
                      <button
                        type="button"
                        className="dt-copyans"
                        onClick={() => copy(i, t.content)}
                      >
                        {copied === i ? 'Copied' : 'Copy answer'}
                      </button>
                    )}
                    {t.sources && t.sources.length > 0 && (
                      <div className="dt-src">
                        <small>{t.failed ? 'Pages' : 'Sources'}</small>
                        {t.sources.map((s) => (
                          <Link key={s.href} href={s.href} onClick={() => setOpen(false)}>
                            {s.title}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {busy && (
                  <div className="dt-turn assistant">
                    <div className="dt-bubble dt-typing" aria-label="Thinking">
                      <i />
                      <i />
                      <i />
                    </div>
                  </div>
                )}
                <div ref={end} />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void ask(q);
                }}
              >
                <textarea
                  ref={input}
                  rows={1}
                  value={q}
                  maxLength={500}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void ask(q);
                    }
                  }}
                  placeholder="Ask a question…"
                  aria-label="Your question"
                />
                <button type="submit" disabled={busy || q.trim().length < 2} aria-label="Send">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 19V5M5 12l7-7 7 7" />
                  </svg>
                </button>
              </form>
              <small className="dt-foot">AI can make mistakes. Check the linked pages.</small>
            </aside>
          </>,
          document.body
        )}
    </>
  );
}
