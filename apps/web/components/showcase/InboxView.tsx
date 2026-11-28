'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Avatar,
  CHANNELS,
  ChannelIcon,
  channelOf,
  Glyph,
  time,
  useToast,
  type ChannelId,
} from './ui';

type Msg = {
  id: string;
  from: 'customer' | 'agent' | 'ai' | 'note';
  text: string;
  time: string;
  via?: ChannelId;
};
type Conv = {
  id: string;
  name: string;
  channel: ChannelId;
  handler: 'ai' | 'human';
  resolved?: boolean;
  waiting?: boolean;
  windowOpen: boolean;
  ticket?: number;
  msgs: Msg[];
  suggestion: string;
  subject: string;
};

const m = (id: string, from: Msg['from'], text: string, t: string): Msg => ({
  id,
  from,
  text,
  time: t,
});

const INITIAL: Conv[] = [
  {
    id: 'c1',
    name: 'Sarah K',
    channel: 'web',
    handler: 'ai',
    windowOpen: true,
    subject: 'Order confirmation email not received',
    suggestion:
      'Thanks for waiting, Sarah. I found your order and have resent the confirmation to your email. It should arrive within a minute.',
    msgs: [
      m(
        '1',
        'customer',
        'Hi, I placed an order yesterday but never got a confirmation email.',
        '2:45 PM'
      ),
      m('2', 'ai', 'I am sorry to hear that! Let me look into it for you.', '2:46 PM'),
      m('3', 'customer', "I can't find my order confirmation", '2:48 PM'),
    ],
  },
  {
    id: 'c2',
    name: 'James L',
    channel: 'whatsapp',
    handler: 'human',
    windowOpen: false,
    waiting: true,
    subject: 'Enterprise pricing enquiry',
    suggestion:
      'Hi James, thanks for your interest. Enterprise includes SSO, audit logs and custom limits. Can I book a short call this week?',
    msgs: [m('1', 'customer', 'Do you offer enterprise pricing?', 'Yesterday')],
  },
  {
    id: 'c3',
    name: 'Amir Hassan',
    channel: 'telegram',
    handler: 'human',
    windowOpen: true,
    waiting: true,
    subject: 'Damaged item received',
    suggestion:
      'I am sorry your item arrived damaged, Amir. Please send a photo and I will arrange a replacement right away.',
    msgs: [m('1', 'customer', 'Damaged item received', '1:10 PM')],
  },
  {
    id: 'c4',
    name: 'Lena Müller',
    channel: 'email',
    handler: 'ai',
    windowOpen: true,
    subject: 'Customizing the widget',
    suggestion:
      'Yes, you can change the colors, logo, greeting and position in Widget settings. Want me to send the guide?',
    msgs: [
      m('1', 'customer', 'Can I customize the widget colors and the greeting?', '12:20 PM'),
      m(
        '2',
        'ai',
        'Absolutely. You can set brand color, logo, greeting and launcher position in Widget settings.',
        '12:21 PM'
      ),
    ],
  },
  {
    id: 'c5',
    name: 'Ryan Mitchell',
    channel: 'web',
    handler: 'human',
    windowOpen: true,
    subject: 'API integration question',
    suggestion:
      'Our REST API and signed webhooks are documented in the developer docs. I can share a Node example if that helps.',
    msgs: [m('1', 'customer', 'RE: API integration. Do you sign webhooks?', '11:02 AM')],
  },
  {
    id: 'c6',
    name: 'Sophie Carter',
    channel: 'messenger',
    handler: 'human',
    windowOpen: true,
    subject: 'Widget setup help',
    suggestion:
      'Happy to help, Sophie. Paste the script tag before the closing body tag and the widget appears automatically.',
    msgs: [m('1', 'customer', 'Need help with widget setup', '10:15 AM')],
  },
  {
    id: 'c7',
    name: 'Emily Watson',
    channel: 'sms',
    handler: 'ai',
    windowOpen: true,
    subject: 'Billing inquiry',
    suggestion:
      'I can see the charge on your invoice from 24 November. Would you like a copy sent to your email?',
    msgs: [
      m('1', 'customer', 'Billing inquiry: I was charged twice', '9:40 AM'),
      m('2', 'ai', 'Let me check your invoices.', '9:40 AM'),
    ],
  },
  {
    id: 'c8',
    name: 'James Rivera',
    channel: 'instagram',
    handler: 'human',
    windowOpen: true,
    resolved: false,
    subject: 'Feature request',
    suggestion: 'Thanks for the idea, James! I have passed it to the product team.',
    msgs: [m('1', 'customer', 'Feature request: dark mode please', 'Mon')],
  },
];

const TASKS: { id: string; label: string }[] = [
  { id: 'switch', label: 'Switch channels' },
  { id: 'open', label: 'Open another conversation' },
  { id: 'takeover', label: 'Take over from the AI' },
  { id: 'reply', label: 'Send a reply' },
  { id: 'ticket', label: 'Create a ticket' },
];

export default function InboxView() {
  const [convs, setConvs] = useState<Conv[]>(INITIAL);
  const [sel, setSel] = useState('c1');
  const [q, setQ] = useState('');
  const [mode, setMode] = useState<'reply' | 'note'>('reply');
  const [text, setText] = useState('');
  const [replyCh, setReplyCh] = useState<Record<string, ChannelId>>({});
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [ticketNo, setTicketNo] = useState(1042);
  const [card, setCard] = useState(true);
  const { show, node } = useToast();
  const msgsRef = useRef<HTMLDivElement>(null);

  const conv = convs.find((c) => c.id === sel)!;
  const ch = replyCh[conv.id] ?? conv.channel;
  const mark = (k: string) => setDone((d) => (d[k] ? d : { ...d, [k]: true }));
  const visible = useMemo(
    () => convs.filter((c) => (c.name + c.subject).toLowerCase().includes(q.toLowerCase())),
    [convs, q]
  );
  const count = TASKS.filter((t) => done[t.id]).length;
  const update = (id: string, fn: (c: Conv) => Conv) =>
    setConvs((all) => all.map((c) => (c.id === id ? fn(c) : c)));

  useEffect(() => {
    const el = msgsRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [conv.msgs.length, sel]);

  const windowClosed = ch === 'whatsapp' && !conv.windowOpen;
  const locked = conv.handler === 'ai' || !!conv.resolved;

  function send() {
    const t = text.trim();
    if (!t || locked) return;
    const msg: Msg =
      mode === 'note'
        ? m(String(Date.now()), 'note', t, time())
        : { ...m(String(Date.now()), 'agent', t, time()), via: ch };
    update(conv.id, (c) => ({ ...c, msgs: [...c.msgs, msg], waiting: false }));
    setText('');
    if (mode === 'reply') {
      mark('reply');
      if (ch !== conv.channel) mark('switch');
    }
  }

  function sendTemplate() {
    update(conv.id, (c) => ({
      ...c,
      windowOpen: true,
      msgs: [
        ...c.msgs,
        {
          ...m(
            String(Date.now()),
            'agent',
            'Template “order_update”: Hi James, we have an update on your enquiry. Reply to continue.',
            time()
          ),
          via: 'whatsapp',
        },
      ],
    }));
    show('Approved template sent. The 24-hour window reopens when James replies.');
    mark('reply');
  }

  function createTicket() {
    if (conv.ticket) return;
    const n = ticketNo + 1;
    setTicketNo(n);
    update(conv.id, (c) => ({ ...c, ticket: n }));
    show(`Ticket #${n} created: “${conv.subject}”. Priority normal, SLA 4h.`);
    mark('ticket');
  }

  function takeOver() {
    update(conv.id, (c) => ({
      ...c,
      handler: 'human',
      msgs: [
        ...c.msgs,
        m(
          String(Date.now()),
          'note',
          'You took over from the AI. A summary was added for context.',
          time()
        ),
      ],
    }));
    mark('takeover');
  }

  function handBack() {
    update(conv.id, (c) => ({ ...c, handler: 'ai' }));
    setText('');
  }

  function resolve() {
    update(conv.id, (c) => ({ ...c, resolved: true }));
    show('Conversation resolved. A satisfaction survey was sent.');
  }

  const dot = (c: Conv) =>
    c.resolved
      ? 'var(--c-stone)'
      : c.handler === 'ai'
        ? 'var(--c-lime)'
        : c.waiting
          ? 'var(--c-orange)'
          : 'var(--brand)';

  return (
    <div className={`sc-inbox${card ? ' has-card' : ''}`}>
      <aside className="sc-list" aria-label="Conversations">
        <div className="sc-search">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search conversations"
            aria-label="Search conversations"
          />
        </div>
        <ul>
          {visible.map((c) => {
            const last = c.msgs[c.msgs.length - 1];
            return (
              <li key={c.id}>
                <button
                  type="button"
                  className={`sc-row${c.id === sel ? ' on' : ''}`}
                  onClick={() => {
                    setSel(c.id);
                    setText('');
                    setMode('reply');
                    if (c.id !== 'c1') mark('open');
                  }}
                >
                  <Avatar name={c.name} />
                  <span className="sc-row-b">
                    <strong>{c.name}</strong>
                    <small>{last.text}</small>
                  </span>
                  <span className="sc-row-m">
                    <ChannelIcon id={c.channel} size={14} />
                    <i style={{ background: dot(c) }} />
                  </span>
                </button>
              </li>
            );
          })}
          {!visible.length && <li className="sc-empty">No conversations match.</li>}
        </ul>
        <p className="sc-legend">
          <i style={{ background: 'var(--c-lime)' }} />
          AI handling <i style={{ background: 'var(--brand)' }} />
          You <i style={{ background: 'var(--c-orange)' }} />
          Waiting <i style={{ background: 'var(--c-stone)' }} />
          Resolved
        </p>
      </aside>

      <section className="sc-thread" aria-label="Conversation">
        <header className="sc-th-h">
          <Avatar name={conv.name} size={36} />
          <div className="sc-th-t">
            <strong>{conv.name}</strong>
            <small>
              {channelOf(conv.channel).label}
              {conv.ticket ? ` · Ticket #${conv.ticket}` : ''}
              {conv.resolved ? ' · Resolved' : ''}
            </small>
          </div>
          <div className="sc-th-a">
            {!conv.resolved &&
              (conv.handler === 'ai' ? (
                <button type="button" className="sc-btn primary" onClick={takeOver}>
                  AI is handling · Take over
                </button>
              ) : (
                <button type="button" className="sc-btn" onClick={handBack}>
                  Hand back to AI
                </button>
              ))}
            <button
              type="button"
              className="sc-btn"
              onClick={createTicket}
              disabled={!!conv.ticket}
            >
              {conv.ticket ? `Ticket #${conv.ticket}` : 'Create ticket'}
            </button>
            <button type="button" className="sc-btn" onClick={resolve} disabled={!!conv.resolved}>
              Resolve
            </button>
          </div>
        </header>

        <div className="sc-chbar" role="group" aria-label="Reply channel">
          {CHANNELS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`sc-ch${ch === c.id ? ' on' : ''}`}
              aria-pressed={ch === c.id}
              aria-label={c.label}
              title={c.label}
              onClick={() => {
                setReplyCh({ ...replyCh, [conv.id]: c.id });
                mark('switch');
              }}
            >
              <ChannelIcon id={c.id} size={18} />
              {ch === c.id && <span>{c.label}</span>}
            </button>
          ))}
        </div>

        <div className="sc-msgs" ref={msgsRef}>
          <span className="sc-day">Today</span>
          {conv.msgs.map((x) => (
            <div key={x.id} className={`sc-msg ${x.from}`}>
              {x.from === 'customer' && <Avatar name={conv.name} size={30} />}
              <div className="sc-bubble">
                {x.from === 'note' && <b>Internal note</b>}
                {x.from === 'ai' && <b>AI agent</b>}
                <p>{x.text}</p>
                <small>
                  {x.time}
                  {x.via ? ` · via ${channelOf(x.via).label}` : ''}
                </small>
              </div>
            </div>
          ))}
        </div>

        {windowClosed && !locked && (
          <div className="sc-warn" role="alert">
            <span>
              WhatsApp’s 24-hour reply window has closed. Only an approved template can be sent now.
            </span>
            <button type="button" className="sc-btn primary" onClick={sendTemplate}>
              Send template
            </button>
          </div>
        )}

        <footer className="sc-composer">
          <div className="sc-ctabs">
            <button
              type="button"
              className={mode === 'reply' ? 'on' : ''}
              onClick={() => setMode('reply')}
            >
              Reply
            </button>
            <button
              type="button"
              className={mode === 'note' ? 'on' : ''}
              onClick={() => setMode('note')}
            >
              Internal note
            </button>
            <button
              type="button"
              onClick={() => {
                if (locked) return;
                setMode('reply');
                setText(conv.suggestion);
              }}
              disabled={locked}
            >
              AI suggest
            </button>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={locked || (windowClosed && mode === 'reply')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder={
              conv.resolved
                ? 'This conversation is resolved.'
                : conv.handler === 'ai'
                  ? 'The AI is handling this chat. Take over to reply.'
                  : mode === 'note'
                    ? 'Write a note only your team can see…'
                    : `Reply via ${channelOf(ch).label}…`
            }
            aria-label="Message"
            rows={2}
          />
          <div className="sc-cfoot">
            <span className="sc-tools">
              <Glyph d="M21 12.5l-8.5 8.5a5 5 0 0 1-7-7L14 5.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l8-8" />{' '}
              Attach · <Glyph d="M3 6h18v12H3z M3 7l9 6 9-6" /> Send document by email
            </span>
            <button
              type="button"
              className="sc-send"
              onClick={send}
              disabled={!text.trim() || locked}
              aria-label="Send"
            >
              <Glyph d="M5 12h14 M13 6l6 6-6 6" size={18} />
            </button>
          </div>
        </footer>
      </section>

      {card && (
        <aside className="sc-try" aria-label="Try it out">
          <div className="sc-try-h">
            <span>ON INBOX</span>
            <button type="button" aria-label="Hide checklist" onClick={() => setCard(false)}>
              –
            </button>
          </div>
          <h4>{count === TASKS.length ? 'You explored the inbox' : 'Try it out'}</h4>
          <ul>
            {TASKS.map((t) => (
              <li key={t.id} className={done[t.id] ? 'ok' : ''}>
                <span className="box">{done[t.id] ? '✓' : ''}</span>
                {t.label}
              </li>
            ))}
          </ul>
          <div className="sc-bar">
            <i style={{ width: `${(count / TASKS.length) * 100}%` }} />
          </div>
          <p>
            Explored {count} of {TASKS.length} areas
          </p>
        </aside>
      )}
      {node}
    </div>
  );
}
