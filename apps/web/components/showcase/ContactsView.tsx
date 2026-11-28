'use client';

import { useState } from 'react';
import { Avatar, ChannelIcon, channelOf, useToast, type ChannelId } from './ui';

type Contact = {
  id: string;
  name: string;
  email: string;
  plan: string;
  country: string;
  ids: { ch: ChannelId; v: string }[];
  chats: number;
  tickets: number;
};

const START: Contact[] = [
  {
    id: 'a',
    name: 'Ada Obi',
    email: 'ada@acme.com',
    plan: 'Pro',
    country: 'Nigeria',
    ids: [{ ch: 'web', v: 'ada@acme.com' }],
    chats: 3,
    tickets: 1,
  },
  {
    id: 'b',
    name: 'A. Obi',
    email: '',
    plan: '',
    country: 'Nigeria',
    ids: [
      { ch: 'whatsapp', v: '+234 801 234 5678' },
      { ch: 'telegram', v: '@ada_o' },
    ],
    chats: 2,
    tickets: 0,
  },
  {
    id: 'c',
    name: 'Lena Müller',
    email: 'lena@studio.de',
    plan: 'Growth',
    country: 'Germany',
    ids: [{ ch: 'email', v: 'lena@studio.de' }],
    chats: 4,
    tickets: 2,
  },
  {
    id: 'd',
    name: 'Ryan Mitchell',
    email: 'ryan@devshop.io',
    plan: 'Pro',
    country: 'United States',
    ids: [
      { ch: 'web', v: 'ryan@devshop.io' },
      { ch: 'sms', v: '+1 555 0100' },
    ],
    chats: 6,
    tickets: 1,
  },
];

export default function ContactsView() {
  const [contacts, setContacts] = useState<Contact[]>(START);
  const [sel, setSel] = useState('a');
  const [merged, setMerged] = useState(false);
  const { show, node } = useToast();
  const c = contacts.find((x) => x.id === sel) ?? contacts[0];
  const hasDup =
    !merged && contacts.some((x) => x.id === 'a') && contacts.some((x) => x.id === 'b');

  function merge() {
    setContacts((all) => {
      const a = all.find((x) => x.id === 'a')!;
      const b = all.find((x) => x.id === 'b')!;
      const next: Contact = {
        ...a,
        name: 'Ada Obi',
        ids: [...a.ids, ...b.ids],
        chats: a.chats + b.chats,
        tickets: a.tickets + b.tickets,
      };
      return all.filter((x) => x.id !== 'b').map((x) => (x.id === 'a' ? next : x));
    });
    setMerged(true);
    setSel('a');
    show('Merged. One profile now holds every channel and the full history.');
  }

  return (
    <div className="sc-contacts">
      <aside className="sc-clist" aria-label="Contacts">
        {contacts.map((x) => (
          <button
            key={x.id}
            type="button"
            className={`sc-row${x.id === c.id ? ' on' : ''}`}
            onClick={() => setSel(x.id)}
          >
            <Avatar name={x.name} />
            <span className="sc-row-b">
              <strong>{x.name}</strong>
              <small>{x.ids.map((i) => channelOf(i.ch).label).join(', ')}</small>
            </span>
          </button>
        ))}
        {hasDup && (
          <div className="sc-dup">
            <p>“Ada Obi” (web) and “A. Obi” (WhatsApp, Telegram) look like the same person.</p>
            <button type="button" className="sc-btn primary" onClick={merge}>
              Merge profiles
            </button>
          </div>
        )}
      </aside>
      <section className="sc-profile" aria-label="Contact profile">
        <header>
          <Avatar name={c.name} size={56} />
          <div>
            <h4>{c.name}</h4>
            <small>{c.email || 'No email yet'}</small>
          </div>
        </header>
        <h5>Channels</h5>
        <ul className="sc-ids">
          {c.ids.map((i) => (
            <li key={i.ch + i.v}>
              <ChannelIcon id={i.ch} size={16} />
              <span>{channelOf(i.ch).label}</span>
              <em>{i.v}</em>
            </li>
          ))}
        </ul>
        <h5>Attributes</h5>
        <dl className="sc-attrs">
          <div>
            <dt>Plan</dt>
            <dd>{c.plan || '—'}</dd>
          </div>
          <div>
            <dt>Country</dt>
            <dd>{c.country}</dd>
          </div>
          <div>
            <dt>Conversations</dt>
            <dd>{c.chats}</dd>
          </div>
          <div>
            <dt>Tickets</dt>
            <dd>{c.tickets}</dd>
          </div>
        </dl>
        <p className="sc-hint">
          One profile per person across every channel, with a single history, so agents never ask
          twice.
        </p>
      </section>
      {node}
    </div>
  );
}
