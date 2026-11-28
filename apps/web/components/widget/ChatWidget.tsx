'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Glyph } from '../showcase/ui';
import { HELP, ICONS, IDEAS, REACTIONS, UPDATES, reply, type Idea, type Update } from './data';
import './widget.css';

type Tab = 'home' | 'messages' | 'help' | 'feedback' | 'updates';
type Detail =
  | { kind: 'conv'; id: string }
  | { kind: 'cat'; id: string }
  | { kind: 'article'; cat: string; id: string }
  | { kind: 'idea-new' }
  | null;
type Msg = { id: number; from: 'you' | 'ai' | 'system'; text: string; time: string };
type Conv = { id: string; title: string; msgs: Msg[]; updated: number };

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: ICONS.home },
  { id: 'messages', label: 'Messages', icon: ICONS.chat },
  { id: 'help', label: 'Help', icon: ICONS.book },
  { id: 'feedback', label: 'Feedback', icon: ICONS.bulb },
  { id: 'updates', label: 'Updates', icon: ICONS.mega },
];

const now = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
let uid = 1;

function Mark({ size = 28 }: { size?: number }) {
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

// Small CSS illustrations for update cards (no images needed).
function UpdateArt({ kind }: { kind: Update['art'] }) {
  if (kind === 'offline') {
    return (
      <div className="cw-art">
        <span className="cw-chip warn">Offline</span>
        <p className="b you">Where is my refund?</p>
        <p className="b ai">
          Refunds take 3 to 5 days.<small>Answered on this device</small>
        </p>
      </div>
    );
  }
  if (kind === 'telegram') {
    return (
      <div className="cw-art">
        <span className="cw-chip ok">Bot connected</span>
        <p className="b field">123456:ABC-DEF…</p>
        <p className="b ai">Webhook registered. Send a test message.</p>
      </div>
    );
  }
  return (
    <div className="cw-art">
      <span className="cw-chip">Playground</span>
      <div className="row">
        <i>Friendly</i>
        <i className="on">Empathetic</i>
        <i>Concise</i>
      </div>
      <p className="b ai">I’m sorry for the trouble. I found your order.</p>
    </div>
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
  const [ideas, setIdeas] = useState<Idea[]>(IDEAS);
  const [voted, setVoted] = useState<Record<string, boolean>>({});
  const [picked, setPicked] = useState<Record<string, number[]>>({});
  const [copied, setCopied] = useState(false);
  const [draft, setDraft] = useState('');
  const [form, setForm] = useState({ title: '', body: '' });
  const bodyRef = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const activeConv = detail?.kind === 'conv' ? convs.find((c) => c.id === detail.id) : undefined;
  useEffect(() => {
    const el = bodyRef.current;
    if (el && detail?.kind === 'conv') el.scrollTop = el.scrollHeight;
  }, [activeConv?.msgs.length, typing, detail]);

  const go = useCallback(
    (t: Tab) => {
      setTab(t);
      setDetail(null);
      if (t === 'messages' && !loaded) setTimeout(() => setLoaded(true), 550);
      if (bodyRef.current) bodyRef.current.scrollTop = 0;
    },
    [loaded]
  );

  const toggle = () => {
    setOpen((o) => !o);
    if (!open) setUnread(0);
  };

  function scheduleReply(convId: string, text: string) {
    setTyping(convId);
    const wait = 900 + Math.min(1600, text.length * 15);
    timers.current.push(
      setTimeout(() => {
        const r = reply(text);
        setTyping(null);
        setConvs((all) =>
          all.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  updated: Date.now(),
                  msgs: [
                    ...c.msgs,
                    { id: uid++, from: 'ai', text: r, time: now() },
                    ...(/teammate/.test(r)
                      ? [
                          {
                            id: uid++,
                            from: 'system' as const,
                            text: 'A teammate will join shortly.',
                            time: now(),
                          },
                        ]
                      : []),
                  ],
                }
              : c
          )
        );
      }, wait)
    );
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
      { id, title: text ? text.slice(0, 40) : 'New conversation', msgs, updated: Date.now() },
      ...all,
    ]);
    setLoaded(true);
    setTab('messages');
    setDetail({ kind: 'conv', id });
    if (text) scheduleReply(id, text);
  }

  function send(e: FormEvent) {
    e.preventDefault();
    const t = draft.trim();
    if (!t || !activeConv) return;
    setDraft('');
    setConvs((all) =>
      all.map((c) =>
        c.id === activeConv.id
          ? {
              ...c,
              updated: Date.now(),
              title: c.title === 'New conversation' ? t.slice(0, 40) : c.title,
              msgs: [...c.msgs, { id: uid++, from: 'you', text: t, time: now() }],
            }
          : c
      )
    );
    scheduleReply(activeConv.id, t);
  }

  function submitIdea(e: FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setIdeas((all) => [
      {
        id: `i${uid++}`,
        title: form.title.trim(),
        body: form.body.trim() || 'No details added.',
        author: 'You',
        votes: 1,
        status: 'open',
      },
      ...all,
    ]);
    setForm({ title: '', body: '' });
    setDetail(null);
  }

  function react(id: string, i: number) {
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
      <div className="cw-hero">
        <h2>
          Hi there <span aria-hidden="true">👋</span>
        </h2>
        <h2 className="dim">How can we help?</h2>
      </div>
      <form
        className="cw-card"
        onSubmit={(e) => {
          e.preventDefault();
          const t = homeText.trim();
          if (t) {
            setHomeText('');
            startConv(t);
          }
        }}
      >
        <span className="cw-avatar">
          <Mark size={22} />
        </span>
        <strong>Send us a message</strong>
        <small>Typically replies in a few minutes</small>
        <div className="cw-input">
          <input
            value={homeText}
            onChange={(e) => setHomeText(e.target.value)}
            placeholder="Write a message…"
            aria-label="Write a message"
          />
          <button type="submit" aria-label="Send" disabled={!homeText.trim()}>
            <Glyph d={ICONS.arrow} size={18} />
          </button>
        </div>
      </form>
      <button type="button" className="cw-link" onClick={() => go('help')}>
        <span className="ic">
          <Glyph d={ICONS.life} size={20} />
        </span>
        Search for help
        <Glyph d={ICONS.chev} size={16} />
      </button>
      <button
        type="button"
        className="cw-link"
        onClick={() => {
          go('feedback');
          setDetail({ kind: 'idea-new' });
        }}
      >
        <span className="ic">
          <Glyph d={ICONS.mail} size={20} />
        </span>
        Submit a request
        <Glyph d={ICONS.chev} size={16} />
      </button>
      <div className="cw-sec">
        <span>
          <Glyph d={ICONS.gift} size={15} /> Latest update
        </span>
        <button type="button" onClick={() => go('updates')}>
          See all <Glyph d={ICONS.chev} size={13} />
        </button>
      </div>
      <button type="button" className="cw-upd mini" onClick={() => go('updates')}>
        <UpdateArt kind={UPDATES[0].art} />
        <span className="meta">
          <em>{UPDATES[0].date}</em>
          <i className="tag">{UPDATES[0].tag}</i>
        </span>
        <strong>{UPDATES[0].title}</strong>
      </button>
    </div>
  );

  const Messages = (
    <div className="cw-pad">
      <h1>Messages</h1>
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
        <>
          <div className="cw-skrow fade" aria-hidden="true">
            <i />
            <span>
              <b />
              <b />
            </span>
          </div>
          <div className="cw-skrow fade" aria-hidden="true">
            <i />
            <span>
              <b />
              <b />
            </span>
          </div>
          <div className="cw-empty">
            <strong>No messages yet</strong>
            <span>Ask a question or report a bug, and we’ll reply right here.</span>
          </div>
        </>
      ) : (
        <ul className="cw-convs">
          {convs.map((c) => {
            const last = c.msgs[c.msgs.length - 1];
            return (
              <li key={c.id}>
                <button type="button" onClick={() => setDetail({ kind: 'conv', id: c.id })}>
                  <span className="cw-avatar">
                    <Mark size={20} />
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
          <p>{m.text}</p>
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
      <h1>Help &amp; Support</h1>
      <label className="cw-search">
        <Glyph d={ICONS.search} size={18} />
        <input
          value={helpQ}
          onChange={(e) => setHelpQ(e.target.value)}
          placeholder="Search help"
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
                  <Glyph d={ICONS.chev} size={16} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="cw-empty small">
            <strong>No articles found</strong>
            <span>Try different words, or send us a message.</span>
            <button type="button" className="cw-btn" onClick={() => startConv(helpQ)}>
              Ask the assistant
            </button>
          </div>
        )
      ) : (
        <ul className="cw-list">
          {HELP.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => setDetail({ kind: 'cat', id: c.id })}>
                <span className="ic">
                  <Glyph d={c.icon} size={20} />
                </span>
                <span className="t">
                  <strong>{c.title}</strong>
                </span>
                <em>{c.articles.length}</em>
                <Glyph d={ICONS.chev} size={16} />
              </button>
            </li>
          ))}
        </ul>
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
              <Glyph d={ICONS.chev} size={16} />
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
        <strong>Still need help?</strong>
        <button
          type="button"
          className="cw-btn"
          onClick={() => startConv(`I need help with: ${article.title}`)}
        >
          Send us a message
        </button>
      </div>
    </div>
  );

  const Feedback = (
    <div className="cw-pad">
      <div className="cw-titlerow">
        <h1>Feedback</h1>
        <button type="button" className="cw-round" aria-label="Filter">
          <Glyph d={ICONS.sliders} size={18} />
        </button>
      </div>
      <label className="cw-search">
        <Glyph d={ICONS.search} size={18} />
        <input
          value={ideaQ}
          onChange={(e) => setIdeaQ(e.target.value)}
          placeholder="Search feedback"
          aria-label="Search feedback"
        />
      </label>
      <ul className="cw-ideas">
        {shownIdeas.map((i) => (
          <li key={i.id}>
            <span className="cw-avatar sm">{i.author[0]}</span>
            <span className="t">
              <strong>{i.title}</strong>
              <small>{i.body}</small>
              <em className={i.status}>{i.status}</em>
              <i>{i.author}</i>
            </span>
            <button
              type="button"
              className={`cw-vote${voted[i.id] ? ' on' : ''}`}
              aria-pressed={!!voted[i.id]}
              aria-label={`Upvote ${i.title}`}
              onClick={() => setVoted((v) => ({ ...v, [i.id]: !v[i.id] }))}
            >
              <Glyph d={ICONS.up} size={14} />
              {i.votes + (voted[i.id] ? 1 : 0)}
            </button>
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
      <h1>Submit feedback</h1>
      <label>
        <span>Title</span>
        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="What would you like to see?"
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
          placeholder="Tell us a bit more (optional)"
          rows={5}
        />
      </label>
      <button type="submit" className="cw-btn primary" disabled={!form.title.trim()}>
        Post feedback
      </button>
    </form>
  );

  const Updates = (
    <div className="cw-pad">
      <h1>Updates</h1>
      <article className="cw-upd">
        <UpdateArt kind={UPDATES[0].art} />
        <div className="meta">
          <em>{UPDATES[0].date}</em>
          <i className="tag">{UPDATES[0].tag}</i>
        </div>
        <h3>{UPDATES[0].title}</h3>
        <p>{UPDATES[0].body}</p>
        <div className="by">
          <span className="cw-avatar sm">
            <Mark size={16} />
          </span>
          <span>
            <strong>The autchat team</strong>
            <small>Product</small>
          </span>
        </div>
      </article>
      <div className="cw-react">
        {REACTIONS.map((r, i) => {
          const on = (picked[UPDATES[0].id] ?? []).includes(i);
          return (
            <button
              key={r}
              type="button"
              className={on ? 'on' : ''}
              aria-pressed={on}
              onClick={() => react(UPDATES[0].id, i)}
            >
              <span aria-hidden="true">{r}</span>
              {UPDATES[0].reactions[i] + (on ? 1 : 0)}
            </button>
          );
        })}
        <button type="button" className="cw-round" aria-label="Copy link" onClick={copyLink}>
          {copied ? '✓' : <Glyph d={ICONS.link} size={18} />}
        </button>
      </div>
      <h4 className="cw-earlier">Earlier</h4>
      <ul className="cw-earl">
        {UPDATES.slice(1).map((u) => (
          <li key={u.id}>
            <span className="meta">
              <em>{u.date}</em>
              <i className="tag">{u.tag}</i>
            </span>
            <strong>{u.title}</strong>
            <p>{u.body}</p>
          </li>
        ))}
      </ul>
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
  const showFab = !detail && ((tab === 'messages' && loaded) || tab === 'feedback');
  const inThread = detail?.kind === 'conv';

  return (
    <div className="cw-root">
      <div
        className={`cw-panel${open ? ' open' : ''}`}
        role="dialog"
        aria-label="autchat help"
        aria-hidden={!open}
      >
        <header className="cw-head">
          {detail ? (
            <button type="button" className="cw-ic" aria-label="Back" onClick={back}>
              <Glyph d={ICONS.back} size={20} />
            </button>
          ) : (
            <span className="cw-logo">
              <Mark size={26} />
            </span>
          )}
          <strong>{detail?.kind === 'conv' ? 'autchat assistant' : 'autchat'}</strong>
          <button
            type="button"
            className="cw-ic right"
            aria-label="Close"
            onClick={() => setOpen(false)}
          >
            <Glyph d={ICONS.x} size={20} />
          </button>
        </header>

        <div className="cw-body" ref={bodyRef}>
          {content}
        </div>

        {showFab && (
          <button
            type="button"
            className="cw-fab"
            onClick={() => (tab === 'messages' ? startConv('') : setDetail({ kind: 'idea-new' }))}
          >
            <Glyph d={tab === 'messages' ? ICONS.pen : ICONS.plus} size={20} />
            {tab === 'messages' ? 'New conversation' : 'Submit feedback'}
          </button>
        )}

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
              <Glyph d={ICONS.arrow} size={18} />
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
                <span className="pill">
                  <Glyph d={t.icon} size={22} />
                </span>
                {t.label}
              </button>
            ))}
          </nav>
        )}
        <div className="cw-powered">
          Powered by <strong>autchat</strong>
        </div>
      </div>

      <button
        type="button"
        className="cw-launch"
        aria-label={open ? 'Close help' : 'Open help'}
        aria-expanded={open}
        onClick={toggle}
      >
        {open ? <Glyph d={ICONS.x} size={26} /> : <Mark size={34} />}
        {!open && unread > 0 && <span className="dot" aria-label="New message" />}
      </button>
    </div>
  );
}
