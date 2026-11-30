'use client';

import { Markdown } from '@/lib/markdown';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { apiBase } from '@/lib/api';
import { Glyph } from '../showcase/ui';
import { HELP, ICONS, REACTIONS } from './data';
import './widget.css';

type Tab = 'home' | 'messages' | 'help' | 'feedback' | 'updates';
type Detail =
  | { kind: 'conv'; id: string }
  | { kind: 'cat'; id: string }
  | { kind: 'article'; cat: string; id: string }
  | { kind: 'idea-new' }
  | null;
type Msg = { id: number; from: 'you' | 'ai' | 'team' | 'system'; text: string; time: string };
type Idea = {
  id: string;
  title: string;
  body: string;
  votes: number;
  status: 'open' | 'planned' | 'shipped';
};
type Update = {
  id: string;
  date: string;
  tag: string;
  title: string;
  body: string;
  reactions: Record<string, number>;
};
type Remote = { id: string; seq: number; sender_type: string; text: string };

const WIDGET_KEY = process.env.NEXT_PUBLIC_AUTCHAT_WIDGET_KEY;
async function widgetCall<T>(
  method: 'GET' | 'POST',
  path: string,
  body?: object,
  token?: string
): Promise<T> {
  const response = await fetch(`${apiBase}${path}`, {
    method,
    credentials: 'omit',
    signal: AbortSignal.timeout(15_000),
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      'X-Public-Key': WIDGET_KEY ?? '',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) throw new Error('Request failed');
  return response.json() as Promise<T>;
}
const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString([], { month: 'short', day: 'numeric' });
type Conv = { id: string; title: string; msgs: Msg[]; updated: number };

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: ICONS.home },
  { id: 'messages', label: 'Chats', icon: ICONS.chat },
  { id: 'help', label: 'Help', icon: ICONS.book },
  { id: 'feedback', label: 'Ideas', icon: ICONS.bulb },
  { id: 'updates', label: 'News', icon: ICONS.mega },
];

const now = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
let uid = 1;

function Mark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 2.3-.25 3.3-.7l3.7.9-.9-3.4A8.5 8.5 0 0 0 12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="1.9" fill="currentColor" />
    </svg>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>('home');
  const [detail, setDetail] = useState<Detail>(null);
  const [unread, setUnread] = useState(1);
  const [convs, setConvs] = useState<Conv[]>([]);
  const [typing, setTyping] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [homeText, setHomeText] = useState('');
  const [helpQ, setHelpQ] = useState('');
  const [ideaQ, setIdeaQ] = useState('');
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [updates, setUpdates] = useState<Update[]>([]);
  const [boardReady, setBoardReady] = useState(false);
  const [ideaError, setIdeaError] = useState('');
  const [voted, setVoted] = useState<Record<string, boolean>>({});
  const [picked, setPicked] = useState<Record<string, number[]>>({});
  const [copied, setCopied] = useState(false);
  const [draft, setDraft] = useState('');
  const [form, setForm] = useState({ title: '', body: '' });
  const bodyRef = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    const openIt = () => {
      setOpen(true);
      setUnread(0);
    };
    window.addEventListener('autchat:open-widget', openIt);
    return () => window.removeEventListener('autchat:open-widget', openIt);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // News and Ideas come from the workspace, not from sample content.
  const loadBoard = useCallback(async () => {
    if (!WIDGET_KEY) {
      setBoardReady(true);
      return;
    }
    try {
      const [u, f] = await Promise.all([
        widgetCall<{ data: Update[] }>('GET', '/widget/updates'),
        widgetCall<{ data: Idea[] }>('GET', '/widget/feedback'),
      ]);
      setUpdates(u.data);
      setIdeas(f.data);
    } catch {
      /* the tabs show their empty state */
    } finally {
      setBoardReady(true);
    }
  }, []);
  useEffect(() => {
    if (open && !boardReady) void loadBoard();
  }, [open, boardReady, loadBoard]);

  // While a chat is open, pick up replies from the team (and anything else added on the server).
  useEffect(() => {
    if (!open || detail?.kind !== 'conv') return;
    const convId = detail.id;
    let stopped = false;
    const tick = async () => {
      const chat = remoteChats.current.get(convId);
      if (!chat || stopped) return;
      try {
        const session = await chat;
        const r = await widgetCall<{ data: Remote[] }>(
          'GET',
          `/widget/conversations/${session.id}/messages?after=${seqs.current[convId] ?? 0}`,
          undefined,
          session.visitor_token
        );
        const fresh: Msg[] = [];
        for (const m of r.data) {
          seqs.current[convId] = Math.max(seqs.current[convId] ?? 0, m.seq);
          if (m.sender_type === 'visitor' || seenMsg.current.has(m.id)) continue;
          seenMsg.current.add(m.id);
          fresh.push({
            id: uid++,
            from: m.sender_type === 'human' ? 'team' : m.sender_type === 'ai' ? 'ai' : 'system',
            text: m.text,
            time: now(),
          });
        }
        if (fresh.length && !stopped)
          setConvs((all) =>
            all.map((c) =>
              c.id === convId ? { ...c, updated: Date.now(), msgs: [...c.msgs, ...fresh] } : c
            )
          );
      } catch {
        /* retried on the next tick */
      }
    };
    const t = setInterval(tick, 3000);
    return () => {
      stopped = true;
      clearInterval(t);
    };
  }, [open, detail]);

  const activeConv = detail?.kind === 'conv' ? convs.find((c) => c.id === detail.id) : undefined;
  useEffect(() => {
    const el = bodyRef.current;
    if (el && detail?.kind === 'conv') el.scrollTop = el.scrollHeight;
  }, [activeConv?.msgs.length, typing, detail]);

  const go = useCallback(
    (t: Tab) => {
      setTab(t);
      setDetail(null);
      if (t === 'messages' && !loaded) timers.current.push(setTimeout(() => setLoaded(true), 500));
      if (bodyRef.current) bodyRef.current.scrollTop = 0;
    },
    [loaded]
  );

  const toggle = () => {
    setOpen((o) => !o);
    if (!open) setUnread(0);
  };

  const remoteChats = useRef(new Map<string, Promise<{ id: string; visitor_token: string }>>());
  const sending = useRef(new Set<string>());
  const seqs = useRef<Record<string, number>>({});
  const seenMsg = useRef(new Set<string>());

  async function scheduleReply(convId: string, text: string) {
    if (sending.current.has(convId)) return;
    sending.current.add(convId);
    setTyping(convId);
    const key = process.env.NEXT_PUBLIC_AUTCHAT_WIDGET_KEY;
    const append = (message: string, from: Msg['from']) =>
      setConvs((all) =>
        all.map((c) =>
          c.id === convId
            ? {
                ...c,
                updated: Date.now(),
                msgs: [...c.msgs, { id: uid++, from, text: message, time: now() }],
              }
            : c
        )
      );
    async function post<T>(path: string, body: object, token?: string): Promise<T> {
      const response = await fetch(`${apiBase}${path}`, {
        method: 'POST',
        credentials: 'omit',
        signal: AbortSignal.timeout(15_000),
        headers: {
          'Content-Type': 'application/json',
          'X-Public-Key': key ?? '',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
      });
      if (!response.ok) throw new Error('Chat request failed');
      return response.json() as Promise<T>;
    }
    try {
      if (!key) {
        append('Chat is unavailable right now.', 'system');
        return;
      }
      let chat = remoteChats.current.get(convId);
      if (!chat) {
        chat = post<{ id: string; visitor_token: string }>('/widget/conversations', {});
        remoteChats.current.set(convId, chat);
        void chat.catch(() => remoteChats.current.delete(convId));
      }
      const session = await chat;
      const result = await post<{
        id: string;
        assistant_reply: { id: string; text: string } | null;
      }>(
        `/widget/conversations/${session.id}/messages`,
        { text, client_msg_id: crypto.randomUUID() },
        session.visitor_token
      );
      seenMsg.current.add(result.id);
      if (result.assistant_reply) {
        seenMsg.current.add(result.assistant_reply.id);
        append(result.assistant_reply.text, 'ai');
      } else append('Message received. An assistant reply is unavailable right now.', 'system');
    } catch {
      append('Could not confirm your message was sent. Please try again.', 'system');
    } finally {
      sending.current.delete(convId);
      setTyping((current) => (current === convId ? null : current));
    }
  }

  function startConv(text: string) {
    const id = `c${uid++}`;
    const msgs: Msg[] = text
      ? [{ id: uid++, from: 'you', text, time: now() }]
      : [
          {
            id: uid++,
            from: 'ai',
            text: 'Hi! I’m the autchat assistant. How can I help today?',
            time: now(),
          },
        ];
    setConvs((all) => [
      { id, title: text ? text.slice(0, 40) : 'New chat', msgs, updated: Date.now() },
      ...all,
    ]);
    setLoaded(true);
    setTab('messages');
    setDetail({ kind: 'conv', id });
    if (text) {
      scheduleReply(id, text);
    }
  }

  function send(e: FormEvent) {
    e.preventDefault();
    const t = draft.trim();
    if (!t || !activeConv || sending.current.has(activeConv.id)) return;
    setDraft('');
    setConvs((all) =>
      all.map((c) =>
        c.id === activeConv.id
          ? {
              ...c,
              updated: Date.now(),
              title: c.title === 'New chat' ? t.slice(0, 40) : c.title,
              msgs: [...c.msgs, { id: uid++, from: 'you', text: t, time: now() }],
            }
          : c
      )
    );
    scheduleReply(activeConv.id, t);
  }

  function submitIdea(e: FormEvent) {
    e.preventDefault();
    const title = form.title.trim();
    if (!title) return;
    setIdeaError('');
    widgetCall<Idea>('POST', '/widget/feedback', {
      title,
      body: form.body.trim() || 'No details added.',
    })
      .then((created) => {
        setIdeas((all) => [{ ...created, votes: created.votes ?? 0, status: 'open' }, ...all]);
        setForm({ title: '', body: '' });
        setDetail(null);
        void loadBoard();
      })
      .catch(() => setIdeaError('Could not post your idea. Please try again.'));
  }

  function react(id: string, i: number) {
    const wasPicked = (picked[id] ?? []).includes(i);
    void widgetCall('POST', `/widget/updates/${id}/reactions`, {
      reaction: REACTIONS[i],
      remove: wasPicked,
    }).catch(() => undefined);
    setPicked((p) => {
      const cur = p[id] ?? [];
      return { ...p, [id]: cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i] };
    });
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/#updates`);
    } catch {
      /* ignore */
    }
    setCopied(true);
    timers.current.push(setTimeout(() => setCopied(false), 1600));
  }

  const openArticle = (cat: string, id: string) => {
    setTab('help');
    setDetail({ kind: 'article', cat, id });
  };

  const results = useMemo(() => {
    const q = helpQ.trim().toLowerCase();
    if (!q) return [];
    return HELP.flatMap((c) => c.articles.map((a) => ({ c, a }))).filter(({ a }) =>
      (a.title + ' ' + a.body).toLowerCase().includes(q)
    );
  }, [helpQ]);

  const shownIdeas = ideas
    .filter((i) => (i.title + i.body).toLowerCase().includes(ideaQ.toLowerCase()))
    .sort((a, b) => b.votes + (voted[b.id] ? 1 : 0) - (a.votes + (voted[a.id] ? 1 : 0)));

  const catId =
    detail?.kind === 'cat' ? detail.id : detail?.kind === 'article' ? detail.cat : undefined;
  const catById = HELP.find((c) => c.id === catId);
  const article =
    detail?.kind === 'article' ? catById?.articles.find((a) => a.id === detail.id) : undefined;

  /* ---------------- views ---------------- */
  const Home = (
    <div className="cw-home">
      <form
        className="cw-ask"
        onSubmit={(e) => {
          e.preventDefault();
          const t = homeText.trim();
          if (t) {
            setHomeText('');
            startConv(t);
          }
        }}
      >
        <Glyph d={ICONS.sparkle} size={16} />
        <input
          value={homeText}
          onChange={(e) => setHomeText(e.target.value)}
          placeholder="Ask anything…"
          aria-label="Ask anything"
        />
        <button type="submit" aria-label="Send" disabled={!homeText.trim()}>
          <Glyph d={ICONS.arrow} size={15} />
        </button>
      </form>
      <div className="cw-chips" aria-label="Quick actions">
        <button type="button" onClick={() => startConv('I want to talk to a human')}>
          Talk to a human
        </button>
        <button type="button" onClick={() => openArticle('channels', 'b1')}>
          Connect Telegram
        </button>
        <button type="button" onClick={() => openArticle('api', 'e1')}>
          Webhooks
        </button>
      </div>
      <ul className="cw-quick">
        <li>
          <button type="button" onClick={() => go('help')}>
            <span className="ic">
              <Glyph d={ICONS.book} size={16} />
            </span>
            <span>
              <strong>Help center</strong>
              <small>
                {HELP.length} topics, {HELP.reduce((n, c) => n + c.articles.length, 0)} articles
              </small>
            </span>
            <Glyph d={ICONS.chev} size={14} />
          </button>
        </li>
        <li>
          <button
            type="button"
            onClick={() => {
              go('feedback');
              setDetail({ kind: 'idea-new' });
            }}
          >
            <span className="ic">
              <Glyph d={ICONS.bulb} size={16} />
            </span>
            <span>
              <strong>Suggest an idea</strong>
              <small>Tell us what to build next</small>
            </span>
            <Glyph d={ICONS.chev} size={14} />
          </button>
        </li>
        {updates[0] && (
          <li>
            <button type="button" onClick={() => go('updates')}>
              <span className="ic">
                <Glyph d={ICONS.mega} size={16} />
              </span>
              <span>
                <strong>{updates[0].title}</strong>
                <small>
                  {shortDate(updates[0].date)} · {updates[0].tag}
                </small>
              </span>
              <Glyph d={ICONS.chev} size={14} />
            </button>
          </li>
        )}
      </ul>
    </div>
  );

  const Messages = (
    <div className="cw-pad">
      <div className="cw-titlerow">
        <h1>Chats</h1>
        <button type="button" className="cw-new" onClick={() => startConv('')}>
          <Glyph d={ICONS.plus} size={14} />
          New
        </button>
      </div>
      {!loaded ? (
        <div aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div className="cw-skrow shim" key={i}>
              <i />
              <span>
                <b />
                <b />
              </span>
            </div>
          ))}
        </div>
      ) : convs.length === 0 ? (
        <div className="cw-empty">
          <span className="ring">
            <Glyph d={ICONS.chat} size={20} />
          </span>
          <strong>No chats yet</strong>
          <span>Ask a question or report a bug.</span>
          <button type="button" className="cw-btn primary" onClick={() => startConv('')}>
            Start a chat
          </button>
        </div>
      ) : (
        <ul className="cw-convs">
          {convs.map((c) => {
            const last = c.msgs[c.msgs.length - 1];
            return (
              <li key={c.id}>
                <button type="button" onClick={() => setDetail({ kind: 'conv', id: c.id })}>
                  <span className="av">
                    <Mark size={16} />
                  </span>
                  <span className="b">
                    <strong>{c.title}</strong>
                    <small>
                      {last.from === 'you' ? 'You: ' : ''}
                      {last.text}
                    </small>
                  </span>
                  <time>{last.time}</time>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );

  const Thread = activeConv && (
    <div className="cw-thread">
      {activeConv.msgs.map((m) => (
        <div key={m.id} className={`cw-m ${m.from}`}>
          {m.from === 'ai' && <b>autchat assistant</b>}
          {m.from === 'team' && <b>Team</b>}
          {m.from === 'you' ? (
            <p>{m.text}</p>
          ) : (
            <div className="md">
              <Markdown text={m.text} />
            </div>
          )}
          <small>{m.time}</small>
        </div>
      ))}
      {typing === activeConv.id && (
        <div className="cw-m ai">
          <p className="cw-dots">
            <i />
            <i />
            <i />
          </p>
        </div>
      )}
      <button
        type="button"
        className="cw-human"
        onClick={() => {
          setConvs((all) =>
            all.map((c) =>
              c.id === activeConv.id
                ? {
                    ...c,
                    msgs: [
                      ...c.msgs,
                      {
                        id: uid++,
                        from: 'system',
                        text: 'A teammate will join shortly. They will see a summary of this chat.',
                        time: now(),
                      },
                    ],
                  }
                : c
            )
          );
        }}
      >
        Talk to a human
      </button>
    </div>
  );

  const Help = (
    <div className="cw-pad">
      <h1>Help center</h1>
      <label className="cw-search">
        <Glyph d={ICONS.search} size={15} />
        <input
          value={helpQ}
          onChange={(e) => setHelpQ(e.target.value)}
          placeholder="Search articles"
          aria-label="Search help"
        />
      </label>
      {helpQ.trim() ? (
        results.length ? (
          <ul className="cw-list">
            {results.map(({ c, a }) => (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => {
                    setHelpQ('');
                    setDetail({ kind: 'article', cat: c.id, id: a.id });
                  }}
                >
                  <span className="t">
                    <strong>{a.title}</strong>
                    <small>{c.title}</small>
                  </span>
                  <Glyph d={ICONS.chev} size={14} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="cw-empty small">
            <strong>No articles found</strong>
            <span>Try other words, or ask the assistant.</span>
            <button type="button" className="cw-btn" onClick={() => startConv(helpQ)}>
              Ask the assistant
            </button>
          </div>
        )
      ) : (
        <div className="cw-grid">
          {HELP.map((c) => (
            <button key={c.id} type="button" onClick={() => setDetail({ kind: 'cat', id: c.id })}>
              <span className="ic">
                <Glyph d={c.icon} size={17} />
              </span>
              <strong>{c.title}</strong>
              <small>
                {c.articles.length} {c.articles.length === 1 ? 'article' : 'articles'}
              </small>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  const Category = detail?.kind === 'cat' && catById && (
    <div className="cw-pad">
      <h1>{catById.title}</h1>
      <ul className="cw-list">
        {catById.articles.map((a) => (
          <li key={a.id}>
            <button
              type="button"
              onClick={() => setDetail({ kind: 'article', cat: catById.id, id: a.id })}
            >
              <span className="t">
                <strong>{a.title}</strong>
              </span>
              <Glyph d={ICONS.chev} size={14} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );

  const Article = article && catById && (
    <div className="cw-pad cw-article">
      <small>{catById.title}</small>
      <h1>{article.title}</h1>
      <p>{article.body}</p>
      <div className="cw-still">
        <strong>Still stuck?</strong>
        <button
          type="button"
          className="cw-btn"
          onClick={() => startConv(`I need help with: ${article.title}`)}
        >
          Ask the assistant
        </button>
      </div>
    </div>
  );

  const Feedback = (
    <div className="cw-pad">
      <div className="cw-titlerow">
        <h1>Ideas</h1>
        <button type="button" className="cw-new" onClick={() => setDetail({ kind: 'idea-new' })}>
          <Glyph d={ICONS.plus} size={14} />
          Suggest
        </button>
      </div>
      <label className="cw-search">
        <Glyph d={ICONS.search} size={15} />
        <input
          value={ideaQ}
          onChange={(e) => setIdeaQ(e.target.value)}
          placeholder="Search ideas"
          aria-label="Search ideas"
        />
      </label>
      <ul className="cw-ideas">
        {shownIdeas.map((i) => (
          <li key={i.id}>
            <button
              type="button"
              className={`cw-vote${voted[i.id] ? ' on' : ''}`}
              aria-pressed={!!voted[i.id]}
              aria-label={`Upvote ${i.title}`}
              onClick={() => {
                setVoted((v) => ({ ...v, [i.id]: !v[i.id] }));
                void widgetCall('POST', `/widget/feedback/${i.id}/vote`, {
                  remove: !!voted[i.id],
                }).catch(() => undefined);
              }}
            >
              <Glyph d={ICONS.up} size={13} />
              <b>{i.votes + (voted[i.id] ? 1 : 0)}</b>
            </button>
            <span className="t">
              <strong>{i.title}</strong>
              <small>{i.body}</small>
              <span className="foot">
                <em className={i.status}>{i.status}</em>
              </span>
            </span>
          </li>
        ))}
        {!shownIdeas.length && (
          <li className="cw-empty small">
            <strong>No ideas match</strong>
            <span>Be the first to suggest it.</span>
          </li>
        )}
      </ul>
    </div>
  );

  const IdeaForm = (
    <form className="cw-pad cw-form" onSubmit={submitIdea}>
      <h1>Suggest an idea</h1>
      <label>
        <span>Title</span>
        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="What should we build?"
          maxLength={80}
          required
          autoFocus
        />
      </label>
      <label>
        <span>Details</span>
        <textarea
          value={form.body}
          onChange={(e) => setForm({ ...form, body: e.target.value })}
          placeholder="Add a bit more (optional)"
          rows={4}
        />
      </label>
      {ideaError && <p role="alert">{ideaError}</p>}
      <button type="submit" className="cw-btn primary" disabled={!form.title.trim()}>
        Post idea
      </button>
    </form>
  );

  const Updates = (
    <div className="cw-pad">
      <h1>What’s new</h1>
      {updates.length === 0 ? (
        <div className="cw-empty small">
          <strong>{boardReady ? 'Nothing new yet' : 'Loading…'}</strong>
          <span>Product news will show up here.</span>
        </div>
      ) : (
        <ol className="cw-tl">
          {updates.map((u, idx) => {
            const mine = picked[u.id] ?? [];
            return (
              <li key={u.id}>
                <span className="dot" />
                <div className="meta">
                  <em>{shortDate(u.date)}</em>
                  <i className="tag">{u.tag}</i>
                </div>
                <h3>{u.title}</h3>
                <p>{u.body}</p>
                <div className="cw-react">
                  {REACTIONS.map((r, i) => (
                    <button
                      key={r}
                      type="button"
                      className={mine.includes(i) ? 'on' : ''}
                      aria-pressed={mine.includes(i)}
                      onClick={() => react(u.id, i)}
                    >
                      <span aria-hidden="true">{r}</span>
                      {(u.reactions[r] ?? 0) + (mine.includes(i) ? 1 : 0)}
                    </button>
                  ))}
                  {idx === 0 && (
                    <button
                      type="button"
                      className="link"
                      aria-label="Copy link"
                      onClick={copyLink}
                    >
                      {copied ? '✓' : <Glyph d={ICONS.link} size={14} />}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );

  let content = Home;
  if (detail?.kind === 'conv') content = Thread ?? Messages;
  else if (detail?.kind === 'cat') content = Category || Help;
  else if (detail?.kind === 'article') content = Article || Help;
  else if (detail?.kind === 'idea-new') content = IdeaForm;
  else if (tab === 'messages') content = Messages;
  else if (tab === 'help') content = Help;
  else if (tab === 'feedback') content = Feedback;
  else if (tab === 'updates') content = Updates;

  const back = () => {
    if (detail?.kind === 'article') setDetail({ kind: 'cat', id: detail.cat });
    else setDetail(null);
  };
  const inThread = detail?.kind === 'conv';
  const onHome = tab === 'home' && !detail;

  return (
    <div className="cw-root">
      <div
        className={`cw-panel${open ? ' open' : ''}`}
        role="dialog"
        aria-label="autchat help"
        aria-hidden={!open}
      >
        <header className={`cw-head${onHome ? ' tall' : ''}`}>
          <div className="row">
            {detail ? (
              <button type="button" className="cw-ic" aria-label="Back" onClick={back}>
                <Glyph d={ICONS.back} size={17} />
              </button>
            ) : (
              <span className="cw-logo">
                <Mark size={18} />
              </span>
            )}
            <strong>{detail?.kind === 'conv' ? 'autchat assistant' : 'autchat'}</strong>
            <span className="cw-online">
              <i />
              Online
            </span>
            <button
              type="button"
              className="cw-ic right"
              aria-label="Close"
              onClick={() => setOpen(false)}
            >
              <Glyph d={ICONS.x} size={17} />
            </button>
          </div>
          {onHome && (
            <div className="cw-greet">
              <h2>How can we help?</h2>
              <p>AI answers instantly. A teammate joins when needed.</p>
            </div>
          )}
        </header>

        <div className="cw-body" ref={bodyRef}>
          {content}
        </div>

        {inThread ? (
          <form className="cw-compose" onSubmit={send}>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a message…"
              aria-label="Message"
              autoFocus
            />
            <button type="submit" aria-label="Send" disabled={!draft.trim()}>
              <Glyph d={ICONS.arrow} size={15} />
            </button>
          </form>
        ) : (
          <nav className="cw-tabs" aria-label="Widget sections">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={tab === t.id ? 'on' : ''}
                aria-current={tab === t.id ? 'page' : undefined}
                onClick={() => go(t.id)}
              >
                <Glyph d={t.icon} size={18} />
                {t.label}
              </button>
            ))}
          </nav>
        )}
      </div>

      <button
        type="button"
        className="cw-launch"
        aria-label={open ? 'Close help' : 'Open help'}
        aria-expanded={open}
        onClick={toggle}
      >
        {open ? <Glyph d={ICONS.x} size={20} /> : <Mark size={24} />}
        {!open && unread > 0 && <span className="dot" aria-label="New message" />}
      </button>
    </div>
  );
}
