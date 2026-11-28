'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { setSession, useSession } from '@/lib/session';
import { Glyph, ChannelIcon, type ChannelId } from '../showcase/ui';
import { ICONS } from '../widget/data';
import './onboarding.css';

type Data = {
  name: string;
  website: string;
  goals: string[];
  channels: string[];
  color: string;
  greeting: string;
  position: 'right' | 'left';
  devEmail: string;
};
const KEY = 'autchat_onboarding';
const INITIAL: Data = {
  name: '',
  website: '',
  goals: ['support'],
  channels: ['web'],
  color: '#1d71ea',
  greeting: 'Hi there! How can we help?',
  position: 'right',
  devEmail: '',
};

const GOALS = [
  {
    id: 'support',
    title: 'Customer support',
    desc: 'Answer product and account questions',
    agent: 'Customer Support',
    icon: ICONS.chat,
  },
  {
    id: 'payment',
    title: 'Payments and billing',
    desc: 'Refunds, failed payments and invoices',
    agent: 'Payment Support',
    icon: 'M3 6h18v12H3z M3 10h18',
  },
  {
    id: 'sales',
    title: 'Sales and leads',
    desc: 'Qualify visitors and book calls',
    agent: 'Sales',
    icon: ICONS.up,
  },
  {
    id: 'onboarding',
    title: 'User onboarding',
    desc: 'Guide new users through setup',
    agent: 'Onboarding',
    icon: ICONS.sparkle,
  },
] as const;

type Opt = { id: string; label: string; ch?: ChannelId };
const CHANNEL_OPTS: Opt[] = [
  { id: 'web', label: 'Website chat', ch: 'web' },
  { id: 'whatsapp', label: 'WhatsApp', ch: 'whatsapp' },
  { id: 'telegram', label: 'Telegram', ch: 'telegram' },
  { id: 'email', label: 'Email', ch: 'email' },
  { id: 'sms', label: 'SMS', ch: 'sms' },
  { id: 'messenger', label: 'Messenger', ch: 'messenger' },
  { id: 'instagram', label: 'Instagram', ch: 'instagram' },
  { id: 'mobile', label: 'Mobile app' },
];

const COLORS = ['#1d71ea', '#d94821', '#bcc658', '#141415', '#8a6bff'];
const STEPS = [
  {
    id: 'workspace',
    label: 'Workspace',
    title: 'Let’s set up your workspace',
    sub: 'Two quick details and we’ll prepare everything else.',
    optional: false,
  },
  {
    id: 'goals',
    label: 'Goals',
    title: 'What should autchat handle?',
    sub: 'Pick one or more. We’ll create a starter AI agent for each.',
    optional: false,
  },
  {
    id: 'channels',
    label: 'Channels',
    title: 'Where do your customers reach you?',
    sub: 'Choose your channels. You can connect each one properly later.',
    optional: false,
  },
  {
    id: 'brand',
    label: 'Brand',
    title: 'Make the widget yours',
    sub: 'This is what your visitors will see. You can change it any time.',
    optional: true,
  },
  {
    id: 'install',
    label: 'Install',
    title: 'Add it to your site',
    sub: 'Paste one snippet and you’re live.',
    optional: true,
  },
] as const;

const CDN = process.env.NEXT_PUBLIC_WIDGET_CDN ?? 'https://cdn.autchat.com/widget.js';
const snippets = (key: string): Record<string, string> => ({
  HTML: `<script src="${CDN}" data-key="${key}" async></script>`,
  React: `import { useEffect } from 'react';\n\nexport function Chat() {\n  useEffect(() => {\n    window.ChatWidget?.init({ publicKey: '${key}' });\n  }, []);\n  return null;\n}`,
  'Next.js': `import Script from 'next/script';\n\n<Script src="${CDN}" data-key="${key}" strategy="afterInteractive" />`,
  'React Native': `import { Chat } from '@autchat/react-native';\n\nChat.init({ publicKey: '${key}' });`,
});

function Mark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 2.3-.25 3.3-.7l3.7.9-.9-3.4A8.5 8.5 0 0 0 12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="1.9" fill="currentColor" />
    </svg>
  );
}

export default function Wizard() {
  const router = useRouter();
  const session = useSession();
  const [step, setStep] = useState(0);
  const [d, setD] = useState<Data>(INITIAL);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('HTML');
  const [key, setKey] = useState('pk_live_…');
  const [copied, setCopied] = useState(false);
  const [check, setCheck] = useState<'idle' | 'checking' | 'live' | 'waiting'>('idle');
  const [sent, setSent] = useState(false);
  const ready = useRef(false);

  useEffect(() => {
    if (session === null) router.replace('/login');
  }, [session, router]);
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as {
        step: number;
        d: Data;
      } | null;
      if (saved) {
        setStep(saved.step);
        setD({ ...INITIAL, ...saved.d });
      } else {
        const c = sessionStorage.getItem('autchat_company');
        if (c) setD((p) => ({ ...p, name: c }));
      }
    } catch {
      /* ignore */
    }
    ready.current = true;
  }, []);
  useEffect(() => {
    if (ready.current) sessionStorage.setItem(KEY, JSON.stringify({ step, d }));
  }, [step, d]);
  useEffect(() => {
    if (STEPS[step].id === 'install')
      api
        .get<{ public_key: string }>('/widget-settings/install')
        .then((r) => setKey(r.public_key))
        .catch(() => undefined);
  }, [step]);

  const set = <K extends keyof Data>(k: K, v: Data[K]) => setD((p) => ({ ...p, [k]: v }));
  const toggle = (k: 'goals' | 'channels', id: string) =>
    setD((p) => ({ ...p, [k]: p[k].includes(id) ? p[k].filter((x) => x !== id) : [...p[k], id] }));

  // 1-4 toggle goals when focus is not in a text field
  useEffect(() => {
    if (STEPS[step].id !== 'goals') return;
    const h = (e: KeyboardEvent) => {
      if (
        (e.target as HTMLElement).tagName === 'INPUT' ||
        (e.target as HTMLElement).tagName === 'TEXTAREA'
      )
        return;
      const g = GOALS[Number(e.key) - 1];
      if (g) toggle('goals', g.id);
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [step]);

  const cur = STEPS[step];
  const valid =
    cur.id === 'workspace'
      ? d.name.trim().length > 1
      : cur.id === 'goals'
        ? d.goals.length > 0
        : cur.id === 'channels'
          ? d.channels.length > 0
          : true;

  async function finish(skipAll = false) {
    setBusy(true);
    setError('');
    try {
      await api.patch('/tenant', {
        onboarded: true,
        ...(d.name.trim() ? { name: d.name.trim() } : {}),
      });
      if (session)
        setSession({
          ...session,
          tenantName: d.name.trim() || session.tenantName,
          onboarded: true,
        });
      sessionStorage.removeItem(KEY);
      router.replace('/dashboard');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not finish setup.');
      setBusy(false);
    }
    void skipAll;
  }

  // Each step saves what it collected, so the backend sees the real flow.
  async function save(): Promise<void> {
    if (cur.id === 'workspace') {
      await api.patch('/tenant', { name: d.name.trim(), website: d.website.trim() || null });
      if (d.website.trim()) {
        const kb = await api.post<{ id: string }>('/knowledge-bases', { name: 'Website' });
        await api.post(`/knowledge-bases/${kb.id}/sources/url`, {
          url: d.website.trim(),
          crawl: { depth: 2 },
        });
      }
    } else if (cur.id === 'goals') {
      for (const id of d.goals) {
        const g = GOALS.find((x) => x.id === id);
        if (g)
          await api.post('/agents', {
            name: g.agent,
            type: id,
            tone: id === 'payment' ? 'empathetic' : 'friendly',
            status: 'active',
          });
      }
    } else if (cur.id === 'channels') {
      for (const id of d.channels.filter((c) => c !== 'web')) {
        const o = CHANNEL_OPTS.find((x) => x.id === id);
        if (o) await api.post('/channels', { type: id, name: o.label });
      }
    } else if (cur.id === 'brand') {
      await api.put('/widget-settings', {
        color: d.color,
        greeting: d.greeting,
        position: d.position,
      });
    }
  }

  async function next(e?: FormEvent) {
    e?.preventDefault();
    if (!valid || busy) return;
    if (cur.id === 'install') {
      await finish();
      return;
    }
    setBusy(true);
    setError('');
    try {
      await save();
      setStep((s) => s + 1);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong.');
    }
    setBusy(false);
  }

  async function sendDev() {
    if (!d.devEmail.includes('@')) {
      setError('Enter your developer’s email.');
      return;
    }
    setError('');
    try {
      await api.post('/invitations', {
        email: d.devEmail.trim(),
        role: 'admin',
        message: `Please add this snippet to our site:\n${snippets(key).HTML}`,
      });
      setSent(true);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not send.');
    }
  }

  async function verify() {
    setCheck('checking');
    try {
      const r = await api.get<{ detected: boolean }>('/widget-settings/install');
      setCheck(r.detected ? 'live' : 'waiting');
    } catch {
      setCheck('waiting');
    }
  }

  const code = useMemo(() => snippets(key)[tab], [key, tab]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      /* ignore */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  if (!session)
    return (
      <div className="ob-boot" aria-busy="true">
        Loading…
      </div>
    );

  /* ---------- step bodies ---------- */
  let body: ReactNode = null;
  if (cur.id === 'workspace') {
    body = (
      <>
        <label className="ob-field">
          <span>Company name</span>
          <input
            value={d.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="Acme Ltd"
            autoFocus
            autoComplete="organization"
          />
        </label>
        <label className="ob-field">
          <span>
            Website <em>optional</em>
          </span>
          <input
            value={d.website}
            onChange={(e) => set('website', e.target.value)}
            placeholder="https://acme.com"
            inputMode="url"
            autoComplete="url"
          />
        </label>
        <p className="ob-hint">
          <Glyph d={ICONS.sparkle} size={14} /> We’ll read your site to teach your AI. You stay in
          control of what it uses.
        </p>
      </>
    );
  } else if (cur.id === 'goals') {
    body = (
      <div className="ob-cards" role="group" aria-label="Goals">
        {GOALS.map((g, i) => {
          const on = d.goals.includes(g.id);
          return (
            <button
              key={g.id}
              type="button"
              className={`ob-card${on ? ' on' : ''}`}
              aria-pressed={on}
              onClick={() => toggle('goals', g.id)}
            >
              <span className="ic">
                <Glyph d={g.icon} size={20} />
              </span>
              <span className="t">
                <strong>{g.title}</strong>
                <small>{g.desc}</small>
              </span>
              <span className="k">{on ? '✓' : i + 1}</span>
            </button>
          );
        })}
      </div>
    );
  } else if (cur.id === 'channels') {
    body = (
      <div className="ob-chips" role="group" aria-label="Channels">
        {CHANNEL_OPTS.map((o) => {
          const on = d.channels.includes(o.id);
          return (
            <button
              key={o.id}
              type="button"
              className={`ob-chip${on ? ' on' : ''}`}
              aria-pressed={on}
              disabled={o.id === 'web'}
              onClick={() => toggle('channels', o.id)}
            >
              {o.ch ? (
                <ChannelIcon id={o.ch} size={18} plain={on} />
              ) : (
                <Glyph d={ICONS.phone} size={18} />
              )}
              {o.label}
              {on && <span className="tick">✓</span>}
            </button>
          );
        })}
      </div>
    );
  } else if (cur.id === 'brand') {
    body = (
      <>
        <div className="ob-field">
          <span>Brand color</span>
          <div className="ob-sw" role="group" aria-label="Brand color">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={c}
                aria-pressed={d.color === c}
                style={{ background: c }}
                onClick={() => set('color', c)}
              />
            ))}
            <input
              value={d.color}
              onChange={(e) => set('color', e.target.value)}
              maxLength={7}
              aria-label="Hex color"
              className="hex"
            />
          </div>
        </div>
        <label className="ob-field">
          <span>Greeting</span>
          <input
            value={d.greeting}
            onChange={(e) => set('greeting', e.target.value)}
            maxLength={70}
          />
        </label>
        <div className="ob-field">
          <span>Position</span>
          <div className="ob-seg" role="group" aria-label="Position">
            {(['right', 'left'] as const).map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={d.position === p}
                onClick={() => set('position', p)}
              >
                {p === 'right' ? 'Bottom right' : 'Bottom left'}
              </button>
            ))}
          </div>
        </div>
      </>
    );
  } else {
    body = (
      <>
        <div className="ob-tabs" role="tablist">
          {Object.keys(snippets(key)).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="ob-code">
          <pre>{code}</pre>
          <button type="button" onClick={copy}>
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <div className="ob-verify">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={verify}
            disabled={check === 'checking'}
          >
            {check === 'checking' ? 'Checking…' : 'Check installation'}
          </button>
          {check === 'live' && <span className="ob-ok">Widget detected on your site</span>}
          {check === 'waiting' && (
            <span className="ob-wait">Not detected yet. Add the snippet, then check again.</span>
          )}
        </div>
        <div className="ob-dev">
          <span>Not your job? Send it to your developer.</span>
          <div>
            <input
              type="email"
              value={d.devEmail}
              onChange={(e) => set('devEmail', e.target.value)}
              placeholder="dev@acme.com"
              aria-label="Developer email"
            />
            <button type="button" className="btn btn-secondary btn-sm" onClick={sendDev}>
              {sent ? 'Sent ✓' : 'Send'}
            </button>
          </div>
        </div>
      </>
    );
  }

  const agents = GOALS.filter((g) => d.goals.includes(g.id));
  return (
    <div className="ob">
      <header className="ob-top">
        <span className="ob-logo">
          <Mark size={22} /> autchat
        </span>
        <ol className="ob-steps" aria-label="Progress">
          {STEPS.map((s, i) => (
            <li
              key={s.id}
              className={i < step ? 'done' : i === step ? 'now' : ''}
              aria-current={i === step ? 'step' : undefined}
            >
              <i>{i < step ? '✓' : i + 1}</i>
              <span>{s.label}</span>
            </li>
          ))}
        </ol>
        <button type="button" className="ob-skipall" onClick={() => finish(true)} disabled={busy}>
          Skip setup
        </button>
      </header>
      <div className="ob-progress" aria-hidden="true">
        <i style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
      </div>

      <div className="ob-body">
        <form className="ob-main" onSubmit={next} key={cur.id}>
          <p className="ob-eyebrow">
            Step {step + 1} of {STEPS.length}
          </p>
          <h1>{cur.title}</h1>
          <p className="ob-sub">{cur.sub}</p>
          <div className="ob-content">{body}</div>
          {error && (
            <p className="ob-err" role="alert">
              {error}
            </p>
          )}
          <div className="ob-actions">
            {step > 0 ? (
              <button
                type="button"
                className="ob-back"
                onClick={() => setStep(step - 1)}
                disabled={busy}
              >
                Back
              </button>
            ) : (
              <span />
            )}
            <span className="grow" />
            {cur.optional && cur.id !== 'install' && (
              <button
                type="button"
                className="ob-skip"
                onClick={() => setStep(step + 1)}
                disabled={busy}
              >
                Skip this step
              </button>
            )}
            <button type="submit" className="btn btn-primary" disabled={!valid || busy}>
              {busy ? 'Saving…' : cur.id === 'install' ? 'Finish and open dashboard' : 'Continue'}
            </button>
          </div>
        </form>

        <aside className="ob-side" aria-label="Preview">
          {cur.id === 'brand' || cur.id === 'install' ? (
            <div className={`ob-stage ${d.position}`}>
              <div className="ob-wpanel">
                <header style={{ background: d.color }}>
                  <span className="lg">
                    <Mark size={16} />
                  </span>
                  <strong>{d.name.trim() || 'Your company'}</strong>
                  <small>Typically replies in minutes</small>
                </header>
                <div className="b">
                  <p>{d.greeting || 'Hi there!'}</p>
                </div>
                <footer>
                  <span>Write a message…</span>
                  <i style={{ background: d.color }} />
                </footer>
              </div>
              <span className="ob-launch" style={{ background: d.color }}>
                <Mark size={22} />
              </span>
            </div>
          ) : (
            <div className="ob-sum">
              <p className="h">Your setup</p>
              <div className="row">
                <small>Workspace</small>
                {d.name.trim() ? <strong>{d.name.trim()}</strong> : <em>Your company name</em>}
                {d.website.trim() && <span className="sub">{d.website.trim()}</span>}
              </div>
              <div className="row">
                <small>AI agents</small>
                {agents.length ? (
                  <div className="tags">
                    {agents.map((g) => (
                      <span key={g.id}>{g.agent}</span>
                    ))}
                  </div>
                ) : (
                  <em>Pick a goal</em>
                )}
              </div>
              <div className="row">
                <small>Channels</small>
                <div className="tags">
                  {d.channels.map((id) => (
                    <span key={id}>{CHANNEL_OPTS.find((o) => o.id === id)?.label}</span>
                  ))}
                </div>
              </div>
            </div>
          )}
          {cur.id === 'install' && (
            <ul className="ob-check">
              <li className="ok">Workspace created</li>
              <li className="ok">
                {agents.length} AI agent{agents.length === 1 ? '' : 's'} ready
              </li>
              <li className="ok">
                {d.channels.length} channel{d.channels.length === 1 ? '' : 's'} selected
              </li>
              <li className={check === 'live' ? 'ok' : ''}>Widget installed</li>
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
