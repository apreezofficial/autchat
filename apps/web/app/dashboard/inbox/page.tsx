'use client';

import Chip from '@/components/dashboard/Chip';
import ResourcePage from '@/components/dashboard/ResourcePage';
import { timeAgo } from '@/lib/format';
import type { Conversation } from '@/lib/models';

export default function InboxPage() {
  return (
    <ResourcePage<Conversation>
      title="Inbox"
      subtitle="Every conversation, on every channel."
      endpoint="/conversations"
      createLabel="New conversation"
      fields={[
        { key: 'contact_name', label: 'Contact name', required: true, placeholder: 'Ada Obi' },
        {
          key: 'channel',
          label: 'Channel',
          type: 'select',
          options: ['web', 'whatsapp', 'telegram', 'email', 'sms', 'messenger', 'instagram'].map(
            (v) => ({ value: v, label: v })
          ),
        },
        { key: 'message', label: 'First message', type: 'textarea', required: true },
      ]}
      toBody={(v) => ({
        contact_name: v.contact_name,
        channel: v.channel || 'web',
        last_message: v.message,
        last_message_at: new Date().toISOString(),
      })}
      deleteLabel="Close"
      columns={[
        { key: 'contact_name', label: 'Contact', render: (r) => <strong>{r.contact_name}</strong> },
        { key: 'channel', label: 'Channel' },
        { key: 'status', label: 'Status', render: (r) => <Chip value={r.status} /> },
        {
          key: 'mode',
          label: 'Handled by',
          render: (r) =>
            r.mode === 'ai' ? 'AI agent' : r.mode === 'human' ? 'Teammate' : 'Copilot',
        },
        {
          key: 'last_message',
          label: 'Last message',
          render: (r) => <span className="db-trunc">{r.last_message}</span>,
        },
        { key: 'last_message_at', label: 'When', render: (r) => timeAgo(r.last_message_at) },
      ]}
    />
  );
}
