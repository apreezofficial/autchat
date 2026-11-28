'use client';

import Chip from '@/components/dashboard/Chip';
import ResourcePage from '@/components/dashboard/ResourcePage';
import { num, timeAgo } from '@/lib/format';
import type { KnowledgeBase } from '@/lib/models';

export default function KnowledgePage() {
  return (
    <ResourcePage<KnowledgeBase>
      title="Knowledge"
      subtitle="What your AI agents are allowed to answer from."
      endpoint="/knowledge-bases"
      createLabel="New knowledge base"
      fields={[{ key: 'name', label: 'Name', required: true, placeholder: 'Help center' }]}
      columns={[
        { key: 'name', label: 'Name', render: (r) => <strong>{r.name}</strong> },
        { key: 'sources_count', label: 'Sources' },
        { key: 'chunks_count', label: 'Chunks', render: (r) => num(r.chunks_count) },
        { key: 'status', label: 'Status', render: (r) => <Chip value={r.status} /> },
        {
          key: 'offline_safe',
          label: 'Offline pack',
          render: (r) => <Chip value={r.offline_safe} />,
        },
        { key: 'updated_at', label: 'Updated', render: (r) => timeAgo(r.updated_at) },
      ]}
    />
  );
}
