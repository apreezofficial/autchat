'use client';

import Chip from '@/components/dashboard/Chip';
import ResourcePage from '@/components/dashboard/ResourcePage';
import { timeAgo } from '@/lib/format';
import type { ChannelConnection } from '@/lib/models';

export default function ChannelsPage() {
  return (
    <ResourcePage<ChannelConnection>
      title="Channels"
      subtitle="Connect where your customers already talk to you."
      endpoint="/channels"
      createLabel="Connect channel"
      fields={[
        {
          key: 'type',
          label: 'Channel',
          type: 'select',
          options: ['whatsapp', 'telegram', 'messenger', 'instagram', 'sms', 'email'].map((v) => ({
            value: v,
            label: v,
          })),
        },
        { key: 'name', label: 'Name', required: true, placeholder: 'Acme Support Bot' },
      ]}
      deleteLabel="Disconnect"
      columns={[
        { key: 'name', label: 'Connection', render: (r) => <strong>{r.name}</strong> },
        { key: 'type', label: 'Channel' },
        { key: 'status', label: 'Status', render: (r) => <Chip value={r.status} /> },
        { key: 'last_event_at', label: 'Last event', render: (r) => timeAgo(r.last_event_at) },
        { key: 'last_error', label: 'Error', render: (r) => r.last_error ?? '—' },
      ]}
    />
  );
}
