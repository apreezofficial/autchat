'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { PageHead } from '@/components/dashboard/ui';
import { api, ApiError } from '@/lib/api';
import { timeAgo } from '@/lib/format';
import type { ListResponse } from '@/lib/models';

type Assistant = {
  id: string;
  name: string;
  type?: string;
  tone?: string;
  response_delay?: string;
  status: 'draft' | 'active' | 'disabled';
  version?: number;
  instructions?: string;
  updated_at?: string;
};

const TYPES = ['support', 'payment', 'sales', 'onboarding', 'triage', 'custom'];
const TONES = ['friendly', 'formal', 'concise', 'playful', 'empathetic'];
const DELAYS: [string, string][] = [
  ['instant', 'Instant'],
  ['human_like', 'Human-like pause'],
  ['fixed', 'Fixed 3 second pause'],
];
const TEMPLATES: Record<string, string> = {
  Support:
    'You are the support assistant for our company. Answer questions about our product, orders and accounts in a friendly, concise way. If you are not sure, say so and offer to bring in a teammate. Never invent policies, prices or order details.',
  Payments:
    'You help customers with payment questions: failed charges, refunds and invoices. Stay calm and empathetic. Never ask for full card numbers or passwords. If money is involved and you cannot resolve it, say a teammate will follow up.',
  Sales:
    'You help visitors choose the right plan. Ask one short question at a time about what they need, then recommend. Be honest about what is free and what is paid. Offer a demo or a call when they are ready.',
};

const msg = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);
const label = (s?: string) => (s ?? '').replace(/_/g, ' ');

type Draft = {
  id?: string;
  name: string;
  type: string;
  tone: string;
  response_delay: string;
  instructions: string;
  live: boolean;
  wasLive: boolean;
};
const blank: Draft = {
  name: '',
  type: 'support',
  tone: 'friendly',
  response_delay: 'instant',
  instructions: TEMPLATES.Support,
  live: true,
  wasLive: false,
};

export default function AssistantPage() {
  const [rows, setRows] = useState<Assistant[] | null>(null);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    try {
      const r = await api.get<ListResponse<Assistant>>('/ai-assistants?limit=100');
      setRows(r.data);
      setError('');
    } catch (e) {
      setRows((x) => x ?? []);
      setError(msg(e, 'Could not load assistants.'));
    }
  }, []);
  useEffect(() => void load(), [load]);

  const hasLive = rows?.some((r) => r.status === 'active') ?? false;

  // One assistant answers at a time, so going live pauses any other live assistant.
  async function pauseOthers(exceptId: string) {
    const others = (rows ?? []).filter((r) => r.status === 'active' && r.id !== exceptId);
    await Promise.all(
      others.map((r) => api.patch(`/ai-assistants/${r.id}`, { status: 'disabled' }))
    );
    return others.length;
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    if (draft.name.trim().length < 2) return setError('Give the assistant a name.');
    setBusy('save');
    setError('');
    try {
      const body = {
        name: draft.name.trim(),
        tone: draft.tone,
        response_delay: draft.response_delay,
        instructions: draft.instructions,
      };
      let id = draft.id;
      if (id) await api.patch(`/ai-assistants/${id}`, body);
      else id = (await api.post<Assistant>('/ai-assistants', { ...body, type: draft.type })).id;
      // Editing a live assistant changes it right away. A draft only goes live when asked.
      if (draft.live && !draft.wasLive) await api.post(`/ai-assistants/${id}/publish`, {});
      setNote(
        draft.live ? 'Saved. This assistant is live.' : 'Saved as a draft. It will not reply yet.'
      );
      setDraft(null);
      await load();
    } catch (err) {
      setError(msg(err, 'Could not save the assistant.'));
    } finally {
      setBusy('');
    }
  }

  async function makeLive(a: Assistant) {
    setBusy(a.id);
    try {
      await api.post(`/ai-assistants/${a.id}/publish`, {});
      const paused = await pauseOthers(a.id);
      setNote(
        `${a.name} is live and answering visitors.${paused ? ' The previously live assistant was paused.' : ''}`
      );
      await load();
    } catch (err) {
      setError(msg(err, 'Could not make it live.'));
    } finally {
      setBusy('');
    }
  }

  async function pause(a: Assistant) {
    setBusy(a.id);
    try {
      await api.patch(`/ai-assistants/${a.id}`, { status: 'disabled' });
      setNote(`${a.name} is paused. Visitors will wait for your team.`);
      await load();
    } catch (err) {
      setError(msg(err, 'Could not pause it.'));
    } finally {
      setBusy('');
    }
  }

  async function remove(a: Assistant) {
    if (!window.confirm(`Delete ${a.name}?`)) return;
    try {
      await api.del(`/ai-assistants/${a.id}`);
      await load();
    } catch (err) {
      setError(msg(err, 'Could not delete it.'));
    }
  }

  return (
    <div className="db-page">
      <PageHead
        title="AI assistant"
        sub="Choose how the AI talks to your visitors. One assistant is live at a time."
        action={
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setDraft({ ...blank })}
          >
            New assistant
          </button>
        }
      />
      {error && (
        <p className="wh-err" role="alert">
          {error}
        </p>
      )}
      {note && (
        <p className="ib-note ok" role="status" onClick={() => setNote('')}>
          {note}
        </p>
      )}
      {rows && !hasLive && (
        <p className="ai-warn">
          No assistant is live, so visitors do not get AI replies. Make one live below, or create a
          new one.
        </p>
      )}

      {rows === null && <span className="db-skel" />}
      {rows?.length === 0 && (
        <div className="wh-empty">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/dashboard/empty-agents.png" alt="" width={200} height={143} />
          <h3>No assistant yet</h3>
          <p>Create one, write how it should help your customers, and make it live.</p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setDraft({ ...blank })}
          >
            New assistant
          </button>
        </div>
      )}

      <div className="ai-grid">
        {rows?.map((a) => (
          <article key={a.id} className="ai-card">
            <div className="top">
              <h3>{a.name}</h3>
              <span className={`ai-status ${a.status}`}>
                {a.status === 'active' ? 'Live' : a.status === 'disabled' ? 'Paused' : 'Draft'}
              </span>
            </div>
            <p className="ai-prompt">
              {a.instructions?.trim() || 'No instructions yet. Add some so it knows how to help.'}
            </p>
            <small className="st-help">
              {label(a.type)} · {a.tone} · {label(a.response_delay ?? 'instant')} · updated{' '}
              {timeAgo(a.updated_at)}
            </small>
            <div className="acts">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setDraft({
                    id: a.id,
                    name: a.name,
                    type: a.type ?? 'support',
                    tone: a.tone ?? 'friendly',
                    response_delay: a.response_delay ?? 'instant',
                    instructions: a.instructions ?? '',
                    live: a.status === 'active',
                    wasLive: a.status === 'active',
                  })
                }
              >
                Edit prompt
              </button>
              {a.status === 'active' ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={busy === a.id}
                  onClick={() => pause(a)}
                >
                  Pause
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={busy === a.id}
                  onClick={() => makeLive(a)}
                >
                  {busy === a.id ? 'Working…' : 'Make live'}
                </button>
              )}
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => remove(a)}>
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>

      {draft && (
        <div
          className="org-modal"
          role="dialog"
          aria-label={draft.id ? 'Edit assistant' : 'New assistant'}
        >
          <form onSubmit={save} className="wh-form ai-form" noValidate>
            <h2>{draft.id ? 'Edit assistant' : 'New assistant'}</h2>
            <label>
              <span>Name</span>
              <input
                autoFocus
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="Support assistant"
              />
            </label>
            <div className="ai-row">
              {!draft.id && (
                <label>
                  <span>Type</span>
                  <select
                    value={draft.type}
                    onChange={(e) => setDraft({ ...draft, type: e.target.value })}
                  >
                    {TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                <span>Tone</span>
                <select
                  value={draft.tone}
                  onChange={(e) => setDraft({ ...draft, tone: e.target.value })}
                >
                  {TONES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Reply speed</span>
                <select
                  value={draft.response_delay}
                  onChange={(e) => setDraft({ ...draft, response_delay: e.target.value })}
                >
                  {DELAYS.map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              <span>Prompt: how should it help your customers?</span>
              <textarea
                rows={7}
                maxLength={10000}
                value={draft.instructions}
                onChange={(e) => setDraft({ ...draft, instructions: e.target.value })}
                placeholder="Describe your business, what the assistant can answer, and when to hand over to a person."
              />
            </label>
            <div className="ai-tpl">
              Start from:
              {Object.entries(TEMPLATES).map(([name, text]) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setDraft({ ...draft, instructions: text })}
                >
                  {name}
                </button>
              ))}
              <small>{draft.instructions.length}/10000</small>
            </div>
            <label className="ai-live">
              <input
                type="checkbox"
                checked={draft.live}
                disabled={draft.wasLive}
                onChange={(e) => setDraft({ ...draft, live: e.target.checked })}
              />
              <span>
                <b>{draft.wasLive ? 'This assistant is live' : 'Make it live when I save'}</b>
                <small>
                  {draft.wasLive
                    ? 'Prompt changes apply to the next reply.'
                    : 'Drafts are saved but do not answer visitors.'}
                </small>
              </span>
            </label>
            {error && <p className="wh-err">{error}</p>}
            <div className="row">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setDraft(null);
                  setError('');
                }}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={busy === 'save'}>
                {busy === 'save' ? 'Saving…' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
