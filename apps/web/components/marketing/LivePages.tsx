'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { http } from '@/lib/api';
import { PrimaryActionButton } from '@/components/Buttons';
import './mk.css';

export function ContactForm() {
  const [state, setState] = useState<'idle' | 'pending' | 'sent' | 'error'>('idle');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === 'pending') return;
    const form = event.currentTarget;
    setState('pending');
    try {
      const result = await http<{ sent?: boolean }>(
        'POST',
        '/contact',
        Object.fromEntries(new FormData(form))
      );
      if (result?.sent !== true) throw new Error('The API did not confirm delivery');
      form.reset();
      setState('sent');
    } catch {
      setState('error');
    }
  }

  return (
    <form className="mk-form" onSubmit={submit}>
      <label>
        Name
        <input name="name" autoComplete="name" required maxLength={120} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required maxLength={254} />
      </label>
      <label>
        How can we help?
        <textarea name="message" rows={6} required maxLength={4000} />
      </label>
      <PrimaryActionButton type="submit" disabled={state === 'pending'}>
        {state === 'pending' ? 'Sending…' : 'Send message'}
      </PrimaryActionButton>
      <p role="status">
        {state === 'sent'
          ? 'Thanks. Your message was sent and we will reply by email.'
          : state === 'error'
            ? 'We could not confirm delivery. Your message is still here, so you can try again.'
            : ''}
      </p>
    </form>
  );
}

const services = ['API', 'Widget', 'Channels', 'AI agents'] as const;
type Condition = 'operational' | 'degraded' | 'unknown';
type ComponentStatus = { name: string; status: Condition; history: Condition[] };
const sample: ComponentStatus[] = services.map((name) => ({
  name,
  status: 'operational',
  history: Array.from({ length: 90 }, (_, day) =>
    day === 24 && name === 'Widget' ? 'degraded' : 'operational'
  ),
}));

export function ServiceStatus() {
  const [components, setComponents] = useState<ComponentStatus[] | null>(null);
  const [sampleMode, setSampleMode] = useState(false);

  useEffect(() => {
    let active = true;
    http<{ components: ComponentStatus[] }>('GET', '/public/status')
      .then((r) => {
        if (!Array.isArray(r?.components) || !r.components.length)
          throw new Error('Missing status');
        if (active) setComponents(r.components);
      })
      .catch(() => {
        if (active) {
          setComponents(sample);
          setSampleMode(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (!components) return <p role="status">Checking service status…</p>;
  const allGood = components.every((c) => c.status === 'operational');
  const label = (s: Condition) =>
    s === 'operational' ? 'Operational' : s === 'degraded' ? 'Degraded' : 'Unknown';

  return (
    <section aria-label="Service status" className="mk-status">
      <p className="mk-banner">
        {allGood ? 'All systems operational' : 'Some systems are affected'}
      </p>
      {sampleMode && (
        <p className="mk-callout warn">
          Live status is not connected yet. The figures below are sample data.
        </p>
      )}
      {components.map(({ name, status, history }) => {
        const days = (Array.isArray(history) ? history : []).slice(-90);
        const padded = [...Array<Condition>(90 - days.length).fill('unknown'), ...days];
        return (
          <article className="mk-svc" key={name}>
            <header>
              <h3>{name}</h3>
              <span
                className={`mk-chip ${status === 'operational' ? 'good' : status === 'degraded' ? 'warn' : ''}`}
              >
                {label(status)}
              </span>
            </header>
            <div className="mk-strip" aria-hidden="true">
              {padded.map((d, i) => (
                <i key={i} data-s={d} />
              ))}
            </div>
            <small>
              {padded.filter((d) => d === 'operational').length} of the last 90 days operational
            </small>
          </article>
        );
      })}
    </section>
  );
}
