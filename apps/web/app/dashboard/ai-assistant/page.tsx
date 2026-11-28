'use client';

import Chip from '@/components/dashboard/Chip';
import ResourcePage from '@/components/dashboard/ResourcePage';
import { timeAgo } from '@/lib/format';
import type { Agent } from '@/lib/models';

const opt = (a: string[]) => a.map((v) => ({ value: v, label: v.replace('_', ' ') }));

export default function AssistantPage() {
  return (
    <ResourcePage<Agent>
      title="AI assistant"
      subtitle="Each assistant has its own tone, speed, knowledge and permissions."
      endpoint="/ai-assistants"
      createLabel="New assistant"
      fields={[
        { key: 'name', label: 'Name', required: true, placeholder: 'Payment Support' },
        {
          key: 'type',
          label: 'Type',
          type: 'select',
          options: opt(['support', 'payment', 'sales', 'onboarding', 'triage', 'custom']),
        },
        {
          key: 'tone',
          label: 'Tone',
          type: 'select',
          options: opt(['friendly', 'formal', 'concise', 'playful', 'empathetic']),
        },
        {
          key: 'response_delay',
          label: 'Response time',
          type: 'select',
          options: opt(['human_like', 'fixed', 'instant']),
        },
      ]}
      columns={[
        { key: 'name', label: 'Assistant', render: (r) => <strong>{r.name}</strong> },
        { key: 'type', label: 'Type' },
        { key: 'status', label: 'Status', render: (r) => <Chip value={r.status} /> },
        { key: 'tone', label: 'Tone' },
        {
          key: 'response_delay',
          label: 'Response time',
          render: (r) => r.response_delay.replace('_', ' '),
        },
        { key: 'version', label: 'Version', render: (r) => `v${r.version}` },
        { key: 'updated_at', label: 'Updated', render: (r) => timeAgo(r.updated_at) },
      ]}
    />
  );
}
