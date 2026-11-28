'use client';

import Link from 'next/link';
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
    <>
      <div className="db-actions">
        <Link href="/dashboard/addons#live" className="btn btn-primary btn-sm">
          Hire live agents by the hour
        </Link>
        <Link href="/dashboard/team" className="btn btn-secondary btn-sm">
          Invite your own agent
        </Link>
      </div>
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
    </>
  );
}
