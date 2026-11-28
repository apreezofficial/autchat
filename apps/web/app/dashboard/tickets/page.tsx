'use client';

import Chip from '@/components/dashboard/Chip';
import ResourcePage from '@/components/dashboard/ResourcePage';
import { timeAgo } from '@/lib/format';
import type { Ticket } from '@/lib/models';

export default function TicketsPage() {
  return (
    <ResourcePage<Ticket>
      title="Tickets"
      subtitle="Cases created by AI agents, rules, forms and your team."
      endpoint="/tickets"
      createLabel="New ticket"
      fields={[
        { key: 'subject', label: 'Subject', required: true },
        {
          key: 'priority',
          label: 'Priority',
          type: 'select',
          options: ['low', 'normal', 'high', 'urgent'].map((v) => ({ value: v, label: v })),
        },
        { key: 'description', label: 'Description', type: 'textarea' },
      ]}
      deleteLabel="Close"
      columns={[
        { key: 'number', label: '#', render: (r) => `#${r.number}` },
        { key: 'subject', label: 'Subject', render: (r) => <strong>{r.subject}</strong> },
        { key: 'contact_name', label: 'Contact' },
        { key: 'status', label: 'Status', render: (r) => <Chip value={r.status} /> },
        { key: 'priority', label: 'Priority', render: (r) => <Chip value={r.priority} /> },
        { key: 'assignee_name', label: 'Assignee', render: (r) => r.assignee_name ?? 'Unassigned' },
        { key: 'sla_due_at', label: 'SLA due', render: (r) => timeAgo(r.sla_due_at) },
      ]}
    />
  );
}
