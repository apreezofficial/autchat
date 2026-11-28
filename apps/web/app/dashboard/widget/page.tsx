'use client';

import { useEffect, useState } from 'react';
import { Box, Copy, PageHead, Toggle } from '@/components/dashboard/ui';
import { api } from '@/lib/api';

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
  const [key, setKey] = useState('pk_live_…');
  const [flags, setFlags] = useState<Record<string, boolean>>({ 'Hide estimated wait time': true });
  const [gdpr, setGdpr] = useState(false);
  const [domains, setDomains] = useState('');
  const [lang, setLang] = useState('en');
  const [sched, setSched] = useState('off');
  const [saved, setSaved] = useState('');

  useEffect(() => {
    api
      .get<Partial<S>>('/widget-settings')
      .then((r) => setS((p) => ({ ...p, ...r })))
      .catch(() => undefined);
    api
      .get<{ public_key: string }>('/widget-settings/install')
      .then((r) => setKey(r.public_key))
      .catch(() => undefined);
  }, []);

  const code = `<script src="${CDN}" data-key="${key}" async></script>`;
  const link = `https://chat.autchat.com/${key}`;
  async function save(part: string, body: unknown) {
    try {
      await api.put('/widget-settings', body);
    } catch {
      /* visible in the call log */
    }
    setSaved(part);
    setTimeout(() => setSaved(''), 1500);
  }

  return (
    <div className="db-page">
      <PageHead
        title="Chat widget"
        sub="Install it, style it and decide when it shows."
        action={
          <button type="button" className="btn btn-primary btn-sm">
            Add widget
          </button>
        }
      />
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
