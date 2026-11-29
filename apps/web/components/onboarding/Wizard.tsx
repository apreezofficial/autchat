'use client';

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useSiteUrl } from '@/lib/site';
import { toast } from '@/lib/toast';
import { localPreview } from '@/lib/local-preview';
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

const CHANNEL_NOTE: Record<string, string> = {
  web: 'Always on',
  whatsapp: 'Business account',
  telegram: 'Connect a bot',
  email: 'Your support inbox',
  sms: 'Text your customers',
  messenger: 'Facebook page',
  instagram: 'Direct messages',
  mobile: 'iOS, Android, React Native',
};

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
    sub: 'Pick one or more. We’ll create a starter AI assistant for each.',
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
    id: 'team',
    label: 'Team',
    title: 'Invite your teammates',
    sub: 'Admins can change settings. Agents can only answer chats and tickets. You can also do this later.',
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

const snippets = (key: string, site: string): Record<string, string> => ({
  HTML: `<script src="${site}/widget.js" data-key="${key}" async></script>`,
  React: `import { useEffect } from 'react';\n\nexport function Chat() {\n  useEffect(() => {\n    const s = document.createElement('script');\n    s.src = '${site}/widget.js';\n    s.dataset.key = '${key}';\n    s.async = true;\n    document.body.appendChild(s);\n    return () => s.remove();\n  }, []);\n  return null;\n}`,
  'Next.js': `import Script from 'next/script';\n\n<Script src="${site}/widget.js" data-key="${key}" strategy="afterInteractive" />`,
  'React Native': `// The native SDK is coming soon. Until then use the REST API:\n// POST ${site}/v1/api/widget/conversations\n// headers: { 'x-public-key': '${key}' }`,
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

const STEP_ART: Record<string, string> = {
  workspace: 'workspace',
  goals: 'goals',
  channels: 'channels',
  brand: 'brand',
  team: 'invite-team',
  install: 'install',
};

function Illo({ src }: { src: string }) {
  const [ok, setOk] = useState(true);
  if (!ok)
    return (
      <svg width="110" height="110" viewBox="0 0 120 120" aria-hidden="true">
        <path
          d="M20 100l22-62 40 40-62 22z"
          fill="#bcc658"
          stroke="#141415"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="78" cy="30" r="6" fill="#1d71ea" />
        <circle cx="98" cy="52" r="5" fill="#d94821" />
      </svg>
    );
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={360} onError={() => setOk(false)} />;
}

export default function Wizard() {
  const router = useRouter();
  const session = useSession();
  const [step, setStep] = useState(0);
  const [d, setD] = useState<Data>(INITIAL);
  const [busy, setBusy] = useState(false);
  const setError = (message: string) => {
    if (message) toast.error(message);
  };
  const error = '';
  const [tab, setTab] = useState('HTML');
  const [key, setKey] = useState('pk_live_…');
  const [copied, setCopied] = useState(false);
  const [check, setCheck] = useState<'idle' | 'checking' | 'live' | 'waiting'>('idle');
  const [sent, setSent] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const site = useSiteUrl();
  const [invites, setInvites] = useState([{ email: '', admin: false }]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (session === null && !localPreview) router.replace('/login');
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
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (hydrated) sessionStorage.setItem(KEY, JSON.stringify({ step, d }));
  }, [step, d, hydrated]);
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
      if (skipAll) router.replace('/dashboard');
      else {
        setBusy(false);
        setDone(true);
      }
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not finish setup.');
      setBusy(false);
    }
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
          await api.post('/ai-assistants', {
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
    } else if (cur.id === 'team') {
      for (const r of invites.filter((x) => /^\S+@\S+\.\S+$/.test(x.email.trim())))
        await api.post('/invitations', {
          email: r.email.trim(),
          role: r.admin ? 'admin' : 'agent',
        });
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
        message: `Please add this snippet to our site:\n${snippets(key, site).HTML}`,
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

  const code = useMemo(() => snippets(key, site)[tab], [key, site, tab]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      /* ignore */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  if (!session && !(localPreview && session === null))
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
      <div className="ob-grid" role="group" aria-label="Goals">
        {GOALS.map((g, i) => {
          const on = d.goals.includes(g.id);
          return (
            <button
              key={g.id}
              type="button"
              className={`ob-opt${on ? ' on' : ''}`}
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
              <i className="k">{on ? '✓' : i + 1}</i>
            </button>
          );
        })}
      </div>
    );
  } else if (cur.id === 'channels') {
    body = (
      <div className="ob-grid" role="group" aria-label="Channels">
        {CHANNEL_OPTS.map((o) => {
          const on = d.channels.includes(o.id);
          return (
            <button
              key={o.id}
              type="button"
              className={`ob-opt${on ? ' on' : ''}`}
              aria-pressed={on}
              disabled={o.id === 'web'}
              onClick={() => toggle('channels', o.id)}
            >
              <span className="ic">
                {o.ch ? (
                  <ChannelIcon id={o.ch} size={20} plain={on} />
                ) : (
                  <Glyph d={ICONS.phone} size={20} />
                )}
              </span>
              <span className="t">
                <strong>{o.label}</strong>
                <small>{CHANNEL_NOTE[o.id]}</small>
              </span>
              {on && <i className="k">✓</i>}
            </button>
          );
        })}
      </div>
    );
  } else if (cur.id === 'brand') {
    body = (
      <div className="ob-split">
        <div className="ob-ctl">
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
              {(['right', 'left'] as const).map((pos) => (
                <button
                  key={pos}
                  type="button"
                  aria-pressed={d.position === pos}
                  onClick={() => set('position', pos)}
                >
                  {pos === 'right' ? 'Bottom right' : 'Bottom left'}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className={`ob-stage ${d.position}`} aria-label="Widget preview">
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
      </div>
    );
  } else if (cur.id === 'team') {
    const upd = (i: number, v: Partial<{ email: string; admin: boolean }>) =>
      setInvites((p) => p.map((x, j) => (j === i ? { ...x, ...v } : x)));
    body = (
      <div className="ob-team">
        <div className="ob-roles">
          <div>
            <strong>Admin</strong>
            <span>Changes settings, billing, agents and channels.</span>
          </div>
          <div>
            <strong>Agent</strong>
            <span>Answers chats and tickets only.</span>
          </div>
        </div>
        {invites.map((r, i) => (
          <div className="ob-inv" key={i}>
            <input
              type="email"
              autoFocus={i === 0}
              placeholder="teammate@company.com"
              value={r.email}
              onChange={(e) => upd(i, { email: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && r.email.trim()) {
                  e.preventDefault();
                  if (i === invites.length - 1)
                    setInvites((p) => [...p, { email: '', admin: false }]);
                }
              }}
            />
            <div className="ob-seg" role="group" aria-label="Role">
              <button
                type="button"
                className={r.admin ? '' : 'on'}
                onClick={() => upd(i, { admin: false })}
              >
                Agent
              </button>
              <button
                type="button"
                className={r.admin ? 'on' : ''}
                onClick={() => upd(i, { admin: true })}
              >
                Admin
              </button>
            </div>
            {invites.length > 1 && (
              <button
                type="button"
                className="ob-x"
                aria-label="Remove"
                onClick={() => setInvites((p) => p.filter((_, j) => j !== i))}
              >
                ×
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setInvites((p) => [...p, { email: '', admin: false }])}
        >
          + Add another
        </button>
        <p className="ob-note">
          Invites are emailed with a link. Skip this and add people any time from Team.
        </p>
      </div>
    );
  } else {
    body = (
      <>
        <div className="ob-tabs" role="tablist">
          {Object.keys(snippets(key, site)).map((t) => (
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
  const summary: Record<string, string> = {
    workspace: d.name.trim(),
    goals: agents.map((g) => g.agent).join(', '),
    channels: `${d.channels.length} selected`,
    brand: 'Widget styled',
    team: 'Invites sent',
    install: '',
  };
  const openChat = () => window.dispatchEvent(new Event('autchat:open-widget'));

  if (done)
    return (
      <div className="ob ob-end">
        <div className="ob-done">
          <div className="ob-confetti" aria-hidden="true">
            {Array.from({ length: 18 }).map((_, i) => (
              <i key={i} style={{ '--i': i } as React.CSSProperties} />
            ))}
          </div>
          <Illo src="/images/onboarding/all-done.png" />
          <h1>You’re all set{d.name.trim() ? `, ${d.name.trim()}` : ''}</h1>
          <ul>
            <li>Workspace created</li>
            {agents.length > 0 && (
              <li>
                {agents.length} starter AI assistant{agents.length > 1 ? 's' : ''} ready
              </li>
            )}
            <li>Widget styled and snippet ready</li>
            {invites.some((x) => x.email.trim()) && <li>Teammate invites sent</li>}
          </ul>
          <p>Want a 30 second tour of the dashboard?</p>
          <div className="row">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => router.replace('/dashboard')}
            >
              Skip the tour
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                sessionStorage.setItem('autchat_tour', '1');
                router.replace('/dashboard');
              }}
            >
              Take the tour
            </button>
          </div>
        </div>
      </div>
    );

  return (
    <div className="ob">
      <aside className="ob-left">
        <span className="ob-logo">
          <Mark size={24} /> autchat
        </span>
        <div className="ob-intro">
          <small>Setup</small>
          <strong>Get autchat running</strong>
          <span>Six quick steps. About two minutes.</span>
        </div>
        <ol className="ob-steps" aria-label="Progress">
          {STEPS.map((st, i) => (
            <li
              key={st.id}
              className={i < step ? 'done' : i === step ? 'now' : ''}
              aria-current={i === step ? 'step' : undefined}
            >
              <i>{i < step ? '✓' : i + 1}</i>
              <span className="l">
                <strong>{st.label}</strong>
                {i < step && summary[st.id] && <small>{summary[st.id]}</small>}
              </span>
            </li>
          ))}
        </ol>
        <div className="ob-help">
          <p>Stuck? We’re here.</p>
          <button type="button" className="ob-chat" onClick={openChat}>
            Chat with us
          </button>
          <button type="button" className="ob-skipall" onClick={() => finish(true)} disabled={busy}>
            Skip setup
          </button>
        </div>
      </aside>

      <main className="ob-right">
        <div className="ob-progress" aria-hidden="true">
          <i style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>
        <form className="ob-form" onSubmit={next} key={cur.id}>
          <div className="ob-scroll">
            <p className="ob-eyebrow">
              Step {step + 1} of {STEPS.length}
            </p>
            <h1>{cur.title}</h1>
            <p className="ob-sub">{cur.sub}</p>
            <div className="ob-content">{body}</div>
            <div className="ob-art" aria-hidden="true">
              <Illo src={`/images/onboarding/${STEP_ART[cur.id]}.png`} />
            </div>
            {error && (
              <p className="ob-err" role="alert">
                {error}
              </p>
            )}
          </div>
          <div className="ob-bar">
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
                Skip
              </button>
            )}
            <button type="submit" className="btn btn-primary" disabled={!valid || busy}>
              {busy
                ? 'Saving…'
                : cur.id === 'install'
                  ? 'Finish setup'
                  : cur.id === 'team' && invites.some((x) => x.email.trim())
                    ? 'Send invites'
                    : 'Next'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
