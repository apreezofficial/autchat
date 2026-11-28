'use client';

import { useEffect, useState } from 'react';

const STEPS = [
  {
    href: '/dashboard/inbox',
    title: 'Inbox',
    body: 'New chats land here. Reply yourself or let your AI agent answer.',
  },
  {
    href: '/dashboard/tickets',
    title: 'Tickets',
    body: 'Longer issues become tickets automatically so nothing gets lost.',
  },
  {
    href: '/dashboard/agents',
    title: 'AI agents',
    body: 'Set the tone, response time and when to hand over to a person.',
  },
  {
    href: '/dashboard/knowledge',
    title: 'Knowledge',
    body: 'Add pages and documents your agent can answer from.',
  },
  {
    href: '/dashboard/channels',
    title: 'Channels',
    body: 'Connect the widget, WhatsApp, Telegram and email.',
  },
  { href: '/dashboard/team', title: 'Team', body: 'Invite teammates and choose who is an admin.' },
];

export default function Tour() {
  const [i, setI] = useState<number | null>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  useEffect(() => {
    if (sessionStorage.getItem('autchat_tour') === '1') setI(0);
  }, []);
  useEffect(() => {
    if (i === null) return;
    const place = () => {
      const el = document.querySelector<HTMLElement>(`.db-side nav a[href="${STEPS[i].href}"]`);
      if (!el) return setPos(null);
      const r = el.getBoundingClientRect();
      setPos({ top: r.top, left: r.right + 14 });
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [i]);

  if (i === null) return null;
  const end = () => {
    sessionStorage.removeItem('autchat_tour');
    setI(null);
  };
  const s = STEPS[i];
  return (
    <div
      className="tour"
      role="dialog"
      aria-label="Dashboard tour"
      style={pos ? { top: pos.top, left: pos.left } : { top: 80, left: 24 }}
    >
      <small>
        Step {i + 1} of {STEPS.length}
      </small>
      <h3>{s.title}</h3>
      <p>{s.body}</p>
      <div>
        <button type="button" className="tour-x" onClick={end}>
          Done
        </button>
        <span />
        {i > 0 && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setI(i - 1)}>
            Back
          </button>
        )}
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => (i === STEPS.length - 1 ? end() : setI(i + 1))}
        >
          {i === STEPS.length - 1 ? 'Finish' : 'Next'}
        </button>
      </div>
    </div>
  );
}
