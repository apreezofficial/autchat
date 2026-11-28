'use client';

import ResourcePage from '@/components/dashboard/ResourcePage';
import { timeAgo } from '@/lib/format';
import type { Contact } from '@/lib/models';

export default function ContactsPage() {
  return (
    <ResourcePage<Contact>
      title="Contacts"
      subtitle="One profile per person, across every channel."
      endpoint="/contacts"
      createLabel="Add contact"
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'email', label: 'Email', type: 'email' },
        { key: 'phone', label: 'Phone', placeholder: '+234…' },
      ]}
      toBody={(v) => ({ name: v.name, email: v.email || null, phone: v.phone || null })}
      columns={[
        { key: 'name', label: 'Name', render: (r) => <strong>{r.name}</strong> },
        { key: 'email', label: 'Email', render: (r) => r.email ?? '—' },
        {
          key: 'identities',
          label: 'Channels',
          render: (r) => r.identities.map((i) => i.channel).join(', ') || '—',
        },
        { key: 'conversations_count', label: 'Chats' },
        { key: 'tickets_count', label: 'Tickets' },
        { key: 'last_seen_at', label: 'Last seen', render: (r) => timeAgo(r.last_seen_at) },
      ]}
    />
  );
}
