'use client';

import { useEffect, useState } from 'react';
import { Box, Copy, PageHead, Toggle } from '@/components/dashboard/ui';
import { api, ApiError } from '@/lib/api';

const CDN = process.env.NEXT_PUBLIC_WIDGET_CDN ?? 'https://cdn.autchat.com/widget.js';
type S = { color: string; greeting: string; position: string };
const FLAGS = [
  [
    'Notifications',
    [
      'Hide estimated wait time',
      'Disable sound notification',
      'Disable message preview on desktop',
      'Disable message preview on mobile',
      'Disable agent typing notification',
      'Disable visitor typing',
      'Disable browser tab notification',
    ],
  ],
  [
    'Visibility',
    [
      'Hide when offline',
      'Hide on desktop',
      'Hide on mobile',
      'Go offline when all agents are offline',
    ],
  ],
  [
    'Features',
    ['Disable emoji', 'Disable file upload', 'Disable chat rating', 'Disable email transcript'],
  ],
] as const;

export default function Widget() {
  const [name, setName] = useState('My website');
  const [active, setActive] = useState(true);
  const [s, setS] = useState<S>({
    color: '#1d71ea',
    greeting: 'Hi there! How can we help?',
    position: 'bottom-right',
  });
  const [key, setKey] = useState('');
  const [flags, setFlags] = useState<Record<string, boolean>>({ 'Hide estimated wait time': true });
  const [gdpr, setGdpr] = useState(false);
  const [domains, setDomains] = useState('');
  const [lang, setLang] = useState('en');
  const [sched, setSched] = useState('off');
  const [saved, setSaved] = useState('');

  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let activeRequest = true;
    setError('');
    Promise.all([
      api.get<
        Partial<S> & {
          name?: string;
          active?: boolean;
          flags?: Record<string, boolean>;
          gdpr?: boolean;
          domains?: string;
          lang?: string;
          schedule?: string;
        }
      >('/widget-settings'),
      api.get<{ public_key: string }>('/widget-settings/install'),
    ])
      .then(([settings, install]) => {
        if (!activeRequest) return;
        setS((value) => ({
          color: settings.color ?? value.color,
          greeting: settings.greeting ?? value.greeting,
          position: settings.position ?? value.position,
        }));
        if (settings.name !== undefined) setName(settings.name);
        if (settings.active !== undefined) setActive(settings.active);
        if (settings.flags !== undefined) setFlags(settings.flags);
        if (settings.gdpr !== undefined) setGdpr(settings.gdpr);
        if (settings.domains !== undefined) setDomains(settings.domains);
        if (settings.lang !== undefined) setLang(settings.lang);
        if (settings.schedule !== undefined) setSched(settings.schedule);
        setKey(install.public_key);
        setLoaded(true);
      })
      .catch((err) => {
        if (activeRequest)
          setError(err instanceof ApiError ? err.message : 'Could not load the widget.');
      });
    return () => {
      activeRequest = false;
    };
  }, [attempt]);

  const code = `<script src="${CDN}" data-key="${key}" async></script>`;
  const link = `https://chat.autchat.com/${key}`;
  async function save(part: string, body: unknown) {
    setError('');
    try {
      await api.put('/widget-settings', body);
      setSaved(part);
      setTimeout(() => setSaved(''), 1500);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save the widget.');
    }
  }
  if (!loaded)
    return (
      <div className="db-page">
        <PageHead title="Chat widget" />
        {error ? (
          <p role="alert">
            {error}{' '}
            <button type="button" onClick={() => setAttempt((n) => n + 1)}>
              Retry
            </button>
          </p>
        ) : (
          <span className="db-skel" />
        )}
      </div>
    );

  return (
    <div className="db-page">
      <PageHead title="Chat widget" sub="Install it, style it and decide when it shows." />
      {error && <p role="alert">{error}</p>}
      <button
        type="button"
        className="btn btn-primary btn-sm"
        onClick={() =>
          void save('all', { ...s, name, active, flags, gdpr, domains, lang, schedule: sched })
        }
      >
        {saved === 'all' ? 'Saved' : 'Save widget settings'}
      </button>
      <div className="st-two">
        <Box title="Widget name">
          <div className="st-row">
            <input className="st-input" value={name} onChange={(e) => setName(e.target.value)} />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => save('name', { name })}
            >
              {saved === 'name' ? 'Saved' : 'Save'}
            </button>
          </div>
        </Box>
        <Box title="Widget code" aside={<Copy text={code} />}>
          <pre className="st-code">{code}</pre>
        </Box>
        <Box title="Widget status">
          <Toggle on={active} onChange={setActive} label={active ? 'Active' : 'Paused'} />
        </Box>
        <Box title="Direct chat link" aside={<Copy text={link} />}>
          <p className="st-field">{link}</p>
        </Box>
        <Box title="Widget ID">
          <p className="st-field">{key}</p>
        </Box>
        <Box title="Appearance">
          <div className="st-row">
            <input
              type="color"
              value={s.color}
              onChange={(e) => setS({ ...s, color: e.target.value })}
              aria-label="Widget colour"
            />
            <code>{s.color}</code>
            <select
              className="st-input"
              value={s.position}
              onChange={(e) => setS({ ...s, position: e.target.value })}
            >
              <option value="bottom-right">Bottom right</option>
              <option value="bottom-left">Bottom left</option>
            </select>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => save('look', s)}
            >
              {saved === 'look' ? 'Saved' : 'Save'}
            </button>
          </div>
        </Box>
        <Box title="Content">
          <div className="st-row">
            <select className="st-input" value={lang} onChange={(e) => setLang(e.target.value)}>
              <option value="en">English</option>
              <option value="fr">French</option>
              <option value="es">Spanish</option>
              <option value="pt">Portuguese</option>
            </select>
          </div>
          <input
            className="st-input"
            value={s.greeting}
            onChange={(e) => setS({ ...s, greeting: e.target.value })}
            aria-label="Greeting"
          />
        </Box>
        <Box title="Schedule">
          <select className="st-input" value={sched} onChange={(e) => setSched(e.target.value)}>
            <option value="off">Always on</option>
            <option value="hours">Business hours only</option>
          </select>
        </Box>
      </div>
      <h2 className="st-h2">Consent form</h2>
      <Box title="Consent">
        <Toggle on={gdpr} onChange={setGdpr} label="Ask European visitors for consent (GDPR)" />
      </Box>
      <h2 className="st-h2">Behaviour</h2>
      <div className="st-two">
        {FLAGS.map(([group, items]) => (
          <Box key={group} title={group}>
            <div className="st-flags">
              {items.map((f) => (
                <Toggle
                  key={f}
                  on={!!flags[f]}
                  onChange={(v) => setFlags((p) => ({ ...p, [f]: v }))}
                  label={f}
                />
              ))}
            </div>
          </Box>
        ))}
      </div>
      <h2 className="st-h2">Availability restriction</h2>
      <div className="st-two">
        <Box title="Domain restriction">
          <small className="st-help">
            By default the widget works on every site where the code is installed. List domains to
            limit it.
          </small>
          <input
            className="st-input"
            placeholder="example.com, shop.example.com"
            value={domains}
            onChange={(e) => setDomains(e.target.value)}
          />
        </Box>
        <Box title="Country restriction">
          <small className="st-help">
            Show or hide the widget for visitors from specific countries.
          </small>
          <button type="button" className="btn btn-secondary btn-sm">
            Configure
          </button>
        </Box>
      </div>
    </div>
  );
}
