'use client';

import { useState } from 'react';
import { ChannelIcon, CHANNELS, useToast, type ChannelId } from './ui';

const INFO: Record<ChannelId, { desc: string; how: string; connected: string }> = {
  web: {
    desc: 'Embed the widget with one script tag.',
    how: 'Copy the snippet into your site.',
    connected: 'Widget detected on your domain.',
  },
  whatsapp: {
    desc: 'Answer on WhatsApp via the Cloud API.',
    how: 'Complete Meta signup. The 24-hour window and templates are handled for you.',
    connected: 'Number verified. 24-hour window tracked per chat.',
  },
  telegram: {
    desc: 'Connect a bot in minutes.',
    how: 'Paste the bot token from BotFather.',
    connected: 'Bot connected and webhook registered.',
  },
  messenger: {
    desc: 'Reply to Facebook page messages.',
    how: 'Sign in and pick your page.',
    connected: 'Page connected.',
  },
  instagram: {
    desc: 'Reply to Instagram DMs.',
    how: 'Sign in and pick your account.',
    connected: 'Account connected.',
  },
  sms: {
    desc: 'Text customers with opt-out handling.',
    how: 'Add your SMS provider credentials and number.',
    connected: 'Number connected. STOP replies are honored.',
  },
  email: {
    desc: 'Send and receive email in the inbox.',
    how: 'Add your sender domain and DNS records.',
    connected: 'Domain verified (SPF, DKIM). Inbound address active.',
  },
};

export default function ChannelsView() {
  const [state, setState] = useState<Record<ChannelId, 'off' | 'connecting' | 'on'>>({
    web: 'on',
    whatsapp: 'off',
    telegram: 'off',
    messenger: 'off',
    instagram: 'off',
    sms: 'off',
    email: 'off',
  });
  const [token, setToken] = useState('');
  const [open, setOpen] = useState<ChannelId | null>(null);
  const { show, node } = useToast();

  function connect(id: ChannelId) {
    if (id === 'telegram' && !token.trim()) {
      show('Paste your bot token first.');
      return;
    }
    setState((s) => ({ ...s, [id]: 'connecting' }));
    setTimeout(() => {
      setState((s) => ({ ...s, [id]: 'on' }));
      setOpen(null);
      show(`${CHANNELS.find((c) => c.id === id)!.label}: ${INFO[id].connected}`);
    }, 900);
  }
  const connected = Object.values(state).filter((v) => v === 'on').length;

  return (
    <div className="sc-channels">
      <p className="sc-hint">
        {connected} of {CHANNELS.length} channels connected. Every channel lands in the same inbox
        and uses the same agents.
      </p>
      <div className="sc-cgrid">
        {CHANNELS.map((c) => (
          <div key={c.id} className={`sc-cc ${state[c.id]}`}>
            <header>
              <ChannelIcon id={c.id} size={22} />
              <strong>{c.label}</strong>
              <em>
                {state[c.id] === 'on'
                  ? 'Connected'
                  : state[c.id] === 'connecting'
                    ? 'Connecting…'
                    : 'Not connected'}
              </em>
            </header>
            <p>{INFO[c.id].desc}</p>
            {state[c.id] === 'on' ? (
              <small className="ok">{INFO[c.id].connected}</small>
            ) : (
              <>
                {open === c.id && <small>{INFO[c.id].how}</small>}
                {open === c.id && c.id === 'telegram' && (
                  <input
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="123456:ABC-DEF…"
                    aria-label="Telegram bot token"
                  />
                )}
                <button
                  type="button"
                  className="sc-btn primary"
                  disabled={state[c.id] === 'connecting'}
                  onClick={() => (open === c.id ? connect(c.id) : setOpen(c.id))}
                >
                  {open === c.id ? 'Connect' : 'Set up'}
                </button>
              </>
            )}
          </div>
        ))}
      </div>
      {node}
    </div>
  );
}
