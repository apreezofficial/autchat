'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import Chip from '@/components/dashboard/Chip';
import { api, ApiError } from '@/lib/api';
import { timeAgo } from '@/lib/format';
import { Markdown } from '@/lib/markdown';
import type { Conversation, ListResponse } from '@/lib/models';

type Msg = {
  id: string;
  seq: number;
  sender_type: 'visitor' | 'human' | 'ai' | 'system';
  text: string;
  created_at: string;
};

const WHO: Record<Msg['sender_type'], string> = {
  visitor: 'Customer',
  human: 'Team',
  ai: 'AI assistant',
  system: 'System',
};

export default function InboxPage() {
  const [convs, setConvs] = useState<Conversation[] | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const picked = useRef(false);
  const [note, setNote] = useState<{ kind: 'error' | 'ok'; text: string } | null>(null);
  const toast = {
    error: (text: string) => setNote({ kind: 'error', text }),
    success: (text: string) => setNote({ kind: 'ok', text }),
  };
  const fail = (e: unknown, fallback: string) =>
    toast.error(e instanceof ApiError ? e.message : fallback);

  const loadList = useCallback(async () => {
    try {
      const r = await api.get<ListResponse<Conversation>>('/conversations?limit=100');
      setConvs(r.data);
    } catch {
      setConvs((c) => c ?? []);
    }
  }, []);

  const loadMsgs = useCallback(async (id: string) => {
    try {
      const r = await api.get<ListResponse<Msg>>(`/conversations/${id}/messages?limit=100`);
      setMsgs((cur) =>
        cur.length === r.data.length && cur.at(-1)?.id === r.data.at(-1)?.id ? cur : r.data
      );
    } catch {
      /* a failed poll is retried on the next tick */
    }
  }, []);

  useEffect(() => {
    void loadList();
    const t = setInterval(loadList, 6000);
    return () => clearInterval(t);
  }, [loadList]);

  useEffect(() => {
    if (!active) return;
    setMsgs([]);
    void loadMsgs(active);
    const t = setInterval(() => loadMsgs(active), 3000);
    return () => clearInterval(t);
  }, [active, loadMsgs]);

  // Scroll only the message box. Scrolling the whole page makes the screen jump on phones.
  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [msgs.length, active]);

  // On a wide screen, open the latest conversation so earlier messages are visible straight away.
  useEffect(() => {
    if (picked.current || !convs?.length) return;
    picked.current = true;
    if (window.innerWidth > 900) setActive(convs[0].id);
  }, [convs]);

  const conv = convs?.find((c) => c.id === active) ?? null;
  const rows = (convs ?? []).filter((c) =>
    `${c.contact_name} ${c.last_message}`.toLowerCase().includes(q.toLowerCase())
  );

  async function send(e: FormEvent) {
    e.preventDefault();
    const value = text.trim();
    if (!value || !conv || busy) return;
    setBusy(true);
    try {
      // Replying as a person switches the chat to the team, so the AI stops answering.
      if (conv.mode === 'ai') await api.post(`/conversations/${conv.id}/takeover`);
      await api.post(`/conversations/${conv.id}/messages`, {
        text: value,
        client_msg_id: `d${Date.now()}`,
      });
      setText('');
      await Promise.all([loadMsgs(conv.id), loadList()]);
    } catch (err) {
      fail(err, 'Could not send the reply.');
    } finally {
      setBusy(false);
    }
  }

  async function takeOver() {
    if (!conv) return;
    try {
      await api.post(`/conversations/${conv.id}/takeover`);
      toast.success('You are handling this conversation now.');
      await loadList();
    } catch (e) {
      fail(e, 'Could not take over.');
    }
  }

  async function resolve() {
    if (!conv) return;
    try {
      await api.patch(`/conversations/${conv.id}`, { status: 'resolved' });
      toast.success('Conversation resolved.');
      await loadList();
    } catch (e) {
      fail(e, 'Could not resolve.');
    }
  }

  async function createTicket() {
    if (!conv) return;
    const first = msgs.find((m) => m.sender_type === 'visitor')?.text ?? conv.last_message;
    try {
      await api.post('/tickets', {
        subject: (first || `Conversation with ${conv.contact_name}`).slice(0, 120),
        description: msgs
          .slice(-8)
          .map((m) => `${WHO[m.sender_type]}: ${m.text}`)
          .join('\n')
          .slice(0, 4000),
        priority: conv.priority ?? 'normal',
        contact_id: conv.contact_id,
        contact_name: conv.contact_name,
        conversation_id: conv.id,
      });
      toast.success('Ticket created. Find it under Tickets.');
      await loadList();
    } catch (e) {
      fail(e, 'Could not create the ticket.');
    }
  }

  return (
    <div className={`db-page ib${active ? ' has-active' : ''}`}>
      <header className="db-ph">
        <div>
          <h1>Inbox</h1>
          <p>Every conversation, on every channel.</p>
        </div>
      </header>
      <div className="ib-grid">
        <aside className="ib-list" aria-label="Conversations">
          <input
            type="search"
            placeholder="Search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search conversations"
          />
          {convs === null && <span className="db-skel" />}
          {convs?.length === 0 && <p className="db-empty">No conversations yet.</p>}
          <ul>
            {rows.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  className={c.id === active ? 'on' : ''}
                  onClick={() => setActive(c.id)}
                >
                  <span className="av">{c.contact_name[0]?.toUpperCase()}</span>
                  <span className="b">
                    <strong>{c.contact_name}</strong>
                    <small>{c.last_message || 'No messages yet'}</small>
                  </span>
                  <span className="meta">
                    <time>{timeAgo(c.last_message_at)}</time>
                    <Chip value={c.status} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <section className="ib-thread" aria-label="Conversation">
          {!conv ? (
            <p className="db-empty">Choose a conversation to read and reply.</p>
          ) : (
            <>
              <header>
                <button type="button" className="ib-back" onClick={() => setActive(null)}>
                  ← Inbox
                </button>
                <div>
                  <strong>{conv.contact_name}</strong>
                  <small>
                    {conv.channel} · {conv.mode === 'ai' ? 'AI is handling' : 'Team is handling'}
                    {conv.ticket_id ? ` · ticket ${conv.ticket_id.slice(0, 8)}` : ''}
                  </small>
                </div>
                <div className="acts">
                  {conv.mode === 'ai' && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={takeOver}>
                      Take over
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={createTicket}
                    disabled={!!conv.ticket_id}
                  >
                    {conv.ticket_id ? 'Ticket created' : 'Create ticket'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={resolve}
                    disabled={conv.status === 'resolved'}
                  >
                    Resolve
                  </button>
                </div>
              </header>
              {note && (
                <p className={`ib-note ${note.kind}`} role="status" onClick={() => setNote(null)}>
                  {note.text}
                </p>
              )}
              <div className="ib-msgs" aria-live="polite" ref={box}>
                {msgs.map((m) => (
                  <div key={m.id} className={`ib-msg ${m.sender_type}`}>
                    <em>{WHO[m.sender_type]}</em>
                    <Markdown text={m.text} />
                  </div>
                ))}
              </div>
              <form onSubmit={send}>
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Write a reply"
                  aria-label="Reply"
                  maxLength={5000}
                />
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={busy || !text.trim()}
                >
                  {busy ? 'Sending…' : 'Send'}
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
