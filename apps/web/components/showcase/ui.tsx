'use client';

import { useCallback, useRef, useState, type ReactNode } from 'react';

export type ChannelId =
  'web' | 'whatsapp' | 'telegram' | 'messenger' | 'instagram' | 'sms' | 'email';

// Generic glyphs (not company logos), tinted per channel.
export const CHANNELS: { id: ChannelId; label: string; color: string; path: string }[] = [
  {
    id: 'web',
    label: 'Web chat',
    color: '#1d71ea',
    path: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    color: '#7d8a24',
    path: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z M9 9.5c.5 2 2.5 4 5 5',
  },
  {
    id: 'telegram',
    label: 'Telegram',
    color: '#6ca3f1',
    path: 'M21 3L3 10.5l6.5 2.5L12 20l3-5 4.5 3z M9.5 13L21 3',
  },
  {
    id: 'messenger',
    label: 'Messenger',
    color: '#8f8a86',
    path: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M7 14l4-4 2.5 2.5L17 9',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    color: '#d94821',
    path: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M17.5 6.5h.01',
  },
  { id: 'sms', label: 'SMS', color: '#a8741a', path: 'M4 5h16v11H9l-5 4z M8 9h8 M8 12h5' },
  { id: 'email', label: 'Email', color: '#3a3a3d', path: 'M3 6h18v12H3z M3 7l9 6 9-6' },
];
export const channelOf = (id: ChannelId) => CHANNELS.find((c) => c.id === id)!;

export function ChannelIcon({
  id,
  size = 18,
  plain,
}: {
  id: ChannelId;
  size?: number;
  plain?: boolean;
}) {
  const c = channelOf(id);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={plain ? 'currentColor' : c.color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={c.path} />
    </svg>
  );
}

export function Glyph({ d, size = 18 }: { d: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

const TINTS = ['#dfe8fb', '#f6dfd7', '#eef0cf', '#e8e6e3', '#dfe8fb', '#f6dfd7'];
const INKS = ['#1655b0', '#a8381a', '#5f6a14', '#4a4846', '#1655b0', '#a8381a'];
export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % TINTS.length;
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <span
      className="sc-av"
      style={{
        width: size,
        height: size,
        background: TINTS[h],
        color: INKS[h],
        fontSize: size * 0.38,
      }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = useCallback((m: string) => {
    setMsg(m);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(null), 2600);
  }, []);
  const node: ReactNode = msg ? (
    <div className="sc-toast" role="status">
      {msg}
    </div>
  ) : null;
  return { show, node };
}

export function Seg<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="sc-seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Toggle({
  on,
  onChange,
  label,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className="sc-switch"
      onClick={() => onChange(!on)}
    >
      <span />
    </button>
  );
}

export const time = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
