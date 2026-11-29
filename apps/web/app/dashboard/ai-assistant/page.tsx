'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import Chip from '@/components/dashboard/Chip';
import ResourcePage from '@/components/dashboard/ResourcePage';
import { timeAgo } from '@/lib/format';
import type { Agent } from '@/lib/models';

const opt = (a: string[]) => a.map((v) => ({ value: v, label: v.replace('_', ' ') }));

export default function AssistantPage() {
  const [selected, setSelected] = useState<(Agent & { instructions?: string }) | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);
  async function save() {
    if (!selected || busy) return;
    setBusy(true);
    try {
      await api.patch(`/ai-assistants/${selected.id}`, {
        instructions: selected.instructions ?? '',
      });
      await api.post(`/ai-assistants/${selected.id}/publish`, {});
      setSelected(null);
      setRefresh((value) => value + 1);
      setMessage('Assistant updated and published.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save the assistant.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {message && <p role="status">{message}</p>}
      {selected && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <label>
            Custom instructions for {selected.name}
            <textarea
              maxLength={10000}
              value={selected.instructions ?? ''}
              onChange={(event) => setSelected({ ...selected, instructions: event.target.value })}
            />
          </label>
          <button className="btn btn-primary" disabled={busy}>
            Save and publish
          </button>
          <button type="button" disabled={busy} onClick={() => setSelected(null)}>
            Cancel
          </button>
        </form>
      )}
      <ResourcePage<Agent & { instructions?: string }>
        key={refresh}
        title="AI assistant"
        subtitle="Each assistant has its own tone, speed, knowledge and permissions."
        endpoint="/ai-assistants"
        createLabel="New assistant"
        fields={[
          {
            key: 'instructions',
            label: 'Custom instructions',
            type: 'textarea',
            placeholder: 'Describe how the assistant should help customers',
          },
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
          {
            key: 'instructions',
            label: 'Instructions',
            render: (assistant) => (
              <button
                className="db-link"
                type="button"
                onClick={() => {
                  setMessage('');
                  setSelected(assistant);
                }}
              >
                Configure
              </button>
            ),
          },
          { key: 'name', label: 'Assistant', render: (r) => <strong>{r.name}</strong> },
          { key: 'type', label: 'Type' },
          { key: 'status', label: 'Status', render: (r) => <Chip value={r.status} /> },
          { key: 'tone', label: 'Tone' },
          {
            key: 'response_delay',
            label: 'Response time',
            render: (r) => (r.response_delay ?? 'instant').replace('_', ' '),
          },
          { key: 'version', label: 'Version', render: (r) => `v${r.version ?? 1}` },
          { key: 'updated_at', label: 'Updated', render: (r) => timeAgo(r.updated_at) },
        ]}
      />
    </>
  );
}
