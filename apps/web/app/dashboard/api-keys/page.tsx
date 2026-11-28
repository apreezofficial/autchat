'use client';

import Chip from '@/components/dashboard/Chip';
import ResourcePage from '@/components/dashboard/ResourcePage';
import { timeAgo } from '@/lib/format';
import type { ApiKey } from '@/lib/models';

export default function ApiKeysPage() {
  return (
    <ResourcePage<ApiKey>
      title="API keys"
      subtitle="Public keys go in the widget. Secret keys stay on your server."
      endpoint="/api-keys"
      createLabel="Create key"
      fields={[
        { key: 'name', label: 'Name', required: true, placeholder: 'Backend server' },
        {
          key: 'mode',
          label: 'Environment',
          type: 'select',
          options: [
            { value: 'test', label: 'Test' },
            { value: 'live', label: 'Live' },
          ],
        },
      ]}
      toBody={(values) => ({ name: values.name, mode: values.mode || 'test' })}
      deleteLabel="Revoke"
      columns={[
        { key: 'name', label: 'Name', render: (r) => <strong>{r.name}</strong> },
        { key: 'prefix', label: 'Key', render: (r) => <code>{r.prefix}…</code> },
        {
          key: 'type',
          label: 'Type',
          render: (r) => <Chip value={r.type === 'secret' ? 'urgent' : 'info'} />,
        },
        { key: 'last_used_at', label: 'Last used', render: (r) => timeAgo(r.last_used_at) },
        { key: 'created_at', label: 'Created', render: (r) => timeAgo(r.created_at) },
      ]}
    />
  );
}
