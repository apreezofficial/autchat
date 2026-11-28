'use client';

import { useRef, useState } from 'react';
import { Box, Copy, PageHead, Toggle } from '@/components/dashboard/ui';
import { api } from '@/lib/api';

const DEFAULT =
  'Hi {{ name }},\n\nYour message has been received and is being reviewed by our team.\nFor your reference, this ticket id is #{{ ticketId }}.';

export default function TicketSettings() {
  const [html, setHtml] = useState(true);
  const [msg, setMsg] = useState(DEFAULT);
  const [saved, setSaved] = useState(false);
  const ta = useRef<HTMLTextAreaElement>(null);
  const insert = (v: string) => {
    const el = ta.current;
    if (!el) return setMsg((m) => m + v);
    const { selectionStart: a, selectionEnd: b } = el;
    setMsg(msg.slice(0, a) + v + msg.slice(b));
    setSaved(false);
  };
  async function save() {
    try {
      await api.put('/ticket-settings', { html_view: html, auto_reply: msg });
    } catch {
      /* shown by the call log */
    }
    setSaved(true);
  }
  return (
    <div className="db-page">
      <PageHead
        title="Ticket settings"
        sub="How tickets are created from email and chat, and what customers hear back."
      />
      <Box title="Ticket forwarding email" aside={<Copy text="tickets@acme.autchat.email" />}>
        <p className="st-field">tickets@acme.autchat.email</p>
        <small className="st-help">Forward or send email here to open a ticket.</small>
      </Box>
      <Box title="Ticket HTML view">
        <Toggle on={html} onChange={setHtml} label="Show tickets in HTML by default" />
      </Box>
      <Box title="Auto-reply message">
        <small className="st-help">Sent to customers when a new ticket is created.</small>
        <div className="st-chips">
          Insert variable:
          <button type="button" onClick={() => insert('{{ name }}')}>
            Name
          </button>
          <button type="button" onClick={() => insert('{{ ticketId }}')}>
            Ticket ID
          </button>
        </div>
        <textarea
          ref={ta}
          className="st-area"
          rows={6}
          maxLength={1000}
          value={msg}
          onChange={(e) => {
            setMsg(e.target.value);
            setSaved(false);
          }}
        />
        <div className="st-foot">
          <span>{msg.length}/1000</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setMsg(DEFAULT)}
          >
            Reset to default
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={save}>
            {saved ? 'Saved' : 'Save'}
          </button>
        </div>
      </Box>
    </div>
  );
}
