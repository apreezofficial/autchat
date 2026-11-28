'use client';

import { useState } from 'react';
import { useToast } from './ui';

type Status = 'open' | 'pending' | 'resolved';
type Priority = 'low' | 'normal' | 'high' | 'urgent';
type Ticket = {
  id: number;
  subject: string;
  contact: string;
  status: Status;
  priority: Priority;
  assignee: string;
  by: 'AI' | 'Rule' | 'Form' | 'Human';
  sla: string;
};

const TEAM = ['Unassigned', 'Ada', 'Tunde', 'Mia'];
const COLS: { id: Status; label: string }[] = [
  { id: 'open', label: 'Open' },
  { id: 'pending', label: 'Pending' },
  { id: 'resolved', label: 'Resolved' },
];
const SLA: Record<Priority, string> = { low: '24h', normal: '4h', high: '1h', urgent: '15m' };

const START: Ticket[] = [
  {
    id: 1038,
    subject: 'Order confirmation not received',
    contact: 'Sarah K',
    status: 'open',
    priority: 'normal',
    assignee: 'Unassigned',
    by: 'AI',
    sla: '3h 12m left',
  },
  {
    id: 1039,
    subject: 'Double charge on invoice',
    contact: 'Emily Watson',
    status: 'open',
    priority: 'high',
    assignee: 'Mia',
    by: 'AI',
    sla: '41m left',
  },
  {
    id: 1040,
    subject: 'Damaged item, wants replacement',
    contact: 'Amir Hassan',
    status: 'pending',
    priority: 'normal',
    assignee: 'Tunde',
    by: 'Rule',
    sla: 'Waiting on customer',
  },
  {
    id: 1041,
    subject: 'Enterprise pricing call',
    contact: 'James L',
    status: 'open',
    priority: 'low',
    assignee: 'Ada',
    by: 'Form',
    sla: '22h left',
  },
  {
    id: 1036,
    subject: 'Webhook signature question',
    contact: 'Ryan Mitchell',
    status: 'resolved',
    priority: 'low',
    assignee: 'Ada',
    by: 'Human',
    sla: 'Met',
  },
];

export default function TicketsView() {
  const [tickets, setTickets] = useState<Ticket[]>(START);
  const [sel, setSel] = useState<number>(1038);
  const { show, node } = useToast();
  const t = tickets.find((x) => x.id === sel)!;
  const patch = (fn: (x: Ticket) => Ticket) =>
    setTickets((all) => all.map((x) => (x.id === sel ? fn(x) : x)));

  return (
    <div className="sc-tickets">
      <div className="sc-cols">
        {COLS.map((c) => (
          <div key={c.id} className="sc-col">
            <h4>
              {c.label} <span>{tickets.filter((x) => x.status === c.id).length}</span>
            </h4>
            {tickets
              .filter((x) => x.status === c.id)
              .map((x) => (
                <button
                  key={x.id}
                  type="button"
                  className={`sc-tk${x.id === sel ? ' on' : ''}`}
                  onClick={() => setSel(x.id)}
                >
                  <span className="sc-tk-top">
                    <b>#{x.id}</b>
                    <em className={`pr ${x.priority}`}>{x.priority}</em>
                  </span>
                  <strong>{x.subject}</strong>
                  <small>
                    {x.contact} · {x.assignee}
                  </small>
                  <small className="sla">SLA: {x.sla}</small>
                </button>
              ))}
          </div>
        ))}
      </div>

      <aside className="sc-tdet" aria-label="Ticket details">
        <h4>Ticket #{t.id}</h4>
        <p className="sc-tsub">{t.subject}</p>
        <p className="sc-hint">
          Created by{' '}
          {t.by === 'AI'
            ? 'an AI agent from the conversation, with a summary and extracted details'
            : t.by === 'Rule'
              ? 'an automation rule'
              : t.by === 'Form'
                ? 'the offline contact form'
                : 'a teammate'}
          . Contact: {t.contact}.
        </p>
        <label>
          Status
          <select
            value={t.status}
            onChange={(e) => {
              const v = e.target.value as Status;
              patch((x) => ({ ...x, status: v, sla: v === 'resolved' ? 'Met' : x.sla }));
              show(`Ticket #${t.id} moved to ${v}. ${t.contact} was notified on their channel.`);
            }}
          >
            {COLS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Priority
          <select
            value={t.priority}
            onChange={(e) => {
              const v = e.target.value as Priority;
              patch((x) => ({
                ...x,
                priority: v,
                sla: x.status === 'resolved' ? x.sla : `${SLA[v]} to resolve`,
              }));
            }}
          >
            {(['low', 'normal', 'high', 'urgent'] as Priority[]).map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label>
          Assignee
          <select
            value={t.assignee}
            onChange={(e) => {
              const v = e.target.value;
              patch((x) => ({ ...x, assignee: v }));
              if (v !== 'Unassigned') show(`Assigned to ${v}.`);
            }}
          >
            {TEAM.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <p className="sc-hint">
          Status changes notify the customer on the channel they used. Replies to a resolved ticket
          reopen it.
        </p>
      </aside>
      {node}
    </div>
  );
}
