'use client';

import ResourcePage from '@/components/dashboard/ResourcePage';

type LiveAgent = {
  id: string;
  name: string;
  status: 'available' | 'away' | 'offline';
  skills: string[];
  open_conversations: number;
};

export default function AgentsPage() {
  return (
    <ResourcePage<LiveAgent>
      title="Agents"
      subtitle="People who answer conversations in this workspace."
      endpoint="/agents"
      empty="No live agents yet. Invite an agent from Team."
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'status', label: 'Availability' },
        { key: 'skills', label: 'Skills', render: (agent) => agent.skills.join(', ') || '—' },
        { key: 'open_conversations', label: 'Open conversations' },
      ]}
    />
  );
}
