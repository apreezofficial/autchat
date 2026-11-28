'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { http } from '@/lib/api';
import { PrimaryActionButton } from '@/components/Buttons';
import styles from '@/app/(site)/marketing.module.css';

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
    <form className={styles.form} onSubmit={submit}>
      <label>
        Name
        <input name="name" autoComplete="name" required maxLength={120} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required maxLength={254} />
      </label>
      <label>
        Message
        <textarea name="message" rows={6} required maxLength={4000} />
      </label>
      <PrimaryActionButton type="submit" disabled={state === 'pending'}>
        {state === 'pending' ? 'Sending…' : 'Send message'}
      </PrimaryActionButton>
      <p role="status">
        {state === 'sent'
          ? 'Your message was sent.'
          : state === 'error'
            ? 'We couldn’t confirm delivery. Your message is still here so you can retry.'
            : ''}
      </p>
    </form>
  );
}

const services = ['API', 'Widget', 'Channels', 'AI'] as const;
type Condition = 'operational' | 'degraded' | 'unknown';
type ComponentStatus = { name: (typeof services)[number]; status: Condition; history: Condition[] };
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
    void http<{ components: ComponentStatus[] }>('GET', '/public/status')
      .then((result) => {
        if (!Array.isArray(result?.components) || !result.components.length)
          throw new Error('Missing status');
        if (active)
          setComponents(
            services.map(
              (name) =>
                result.components.find((item) => item?.name === name) ?? {
                  name,
                  status: 'unknown',
                  history: [],
                }
            )
          );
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

  return (
    <section aria-label="Service status">
      <p>
        {sampleMode
          ? 'Live status unavailable. The following is sample data.'
          : 'Latest reported status.'}
      </p>
      <p>
        90-day history, oldest to newest. Lime means operational, orange means degraded, and stone
        means unknown.
      </p>
      <div className={styles.grid}>
        {components.map(({ name, status, history }) => {
          const days = (Array.isArray(history) ? history : []).slice(-90);
          const padded = [...Array<Condition>(90 - days.length).fill('unknown'), ...days];
          return (
            <section className={styles.card} key={name}>
              <h2>{name}</h2>
              <span className={styles.chip}>
                {status === 'operational'
                  ? 'Operational'
                  : status === 'degraded'
                    ? 'Degraded'
                    : 'Unknown'}
              </span>
              <div className={styles.strip} aria-hidden="true">
                {padded.map((day, i) => (
                  <span key={i} data-state={day} />
                ))}
              </div>
              <p>
                {padded.filter((day) => day === 'operational').length} of 90 days reported
                operational.
              </p>
            </section>
          );
        })}
      </div>
    </section>
  );
}
