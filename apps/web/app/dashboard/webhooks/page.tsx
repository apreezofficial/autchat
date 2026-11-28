'use client';

import Chip from '@/components/dashboard/Chip';
import ResourcePage from '@/components/dashboard/ResourcePage';
import { timeAgo } from '@/lib/format';
import type { Webhook } from '@/lib/models';

export default function WebhooksPage() {
  return (
    <ResourcePage<Webhook>
      title="Webhooks"
      subtitle="Signed events sent to your own systems."
      endpoint="/webhooks"
      createLabel="Add endpoint"
      fields={[
        {
          key: 'url',
          label: 'Endpoint URL',
          type: 'url',
          required: true,
          placeholder: 'https://acme.com/hooks/chat',
        },
        {
          key: 'events',
          label: 'Events (comma separated)',
          placeholder: 'ticket.created, conversation.resolved',
          parse: (v) =>
            v
              .split(',')
              .map((x) => x.trim())
              .filter(Boolean),
        },
      ]}
      columns={[
        { key: 'url', label: 'Endpoint', render: (r) => <strong>{r.url}</strong> },
        { key: 'events', label: 'Events', render: (r) => r.events.join(', ') },
        { key: 'active', label: 'Active', render: (r) => <Chip value={r.active} /> },
        { key: 'failure_count', label: 'Failures' },
        {
          key: 'last_delivery_at',
          label: 'Last delivery',
          render: (r) => timeAgo(r.last_delivery_at),
        },
      ]}
    />
  );
}
