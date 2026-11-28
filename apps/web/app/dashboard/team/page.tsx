'use client';

import Chip from '@/components/dashboard/Chip';
import ResourcePage from '@/components/dashboard/ResourcePage';
import { timeAgo } from '@/lib/format';
import type { Member } from '@/lib/models';

export default function TeamPage() {
  return (
    <ResourcePage<Member>
      title="Team"
      subtitle="Who can sign in, and what they can do."
      endpoint="/members"
      createEndpoint="/invitations"
      createLabel="Invite teammate"
      fields={[
        { key: 'email', label: 'Email', type: 'email', required: true },
        {
          key: 'role',
          label: 'Role',
          type: 'select',
          options: ['agent', 'admin', 'viewer'].map((v) => ({ value: v, label: v })),
        },
      ]}
      deleteLabel="Remove"
      columns={[
        { key: 'name', label: 'Name', render: (r) => <strong>{r.name}</strong> },
        { key: 'email', label: 'Email' },
        { key: 'role', label: 'Role' },
        { key: 'status', label: 'Status', render: (r) => <Chip value={r.status} /> },
        { key: 'last_active_at', label: 'Last active', render: (r) => timeAgo(r.last_active_at) },
      ]}
    />
  );
}
