'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { api } from '@/lib/api';
import { localPreview } from '@/lib/local-preview';
import { clearSession, useSession } from '@/lib/session';
import InstallButton from '../pwa/InstallButton';
import Tour from './Tour';
import NotificationsPrompt from '../pwa/NotificationsPrompt';
import { Glyph } from '../showcase/ui';
import { ICONS } from '../widget/data';

const USERS =
  'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M3 20c0-3 3-5 6-5s6 2 6 5 M17 11a2.5 2.5 0 1 0 0-5 M21 19c0-2-1.5-3.6-3.5-4.2';
const NAV: { group: string; items: { href: string; label: string; icon: string }[] }[] = [
  {
    group: 'Support',
    items: [
      { href: '/dashboard', label: 'Overview', icon: 'M3 12h4l3-8 4 16 3-8h4' },
      { href: '/dashboard/inbox', label: 'Inbox', icon: ICONS.inbox },
      { href: '/dashboard/tickets', label: 'Tickets', icon: ICONS.file },
      { href: '/dashboard/contacts', label: 'Contacts', icon: USERS },
    ],
  },
  {
    group: 'Automation',
    items: [
      { href: '/dashboard/agents', label: 'AI agents', icon: ICONS.sparkle },
      { href: '/dashboard/knowledge', label: 'Knowledge', icon: ICONS.book },
      { href: '/dashboard/channels', label: 'Channels', icon: ICONS.chat },
      { href: '/dashboard/analytics', label: 'Analytics', icon: 'M5 20V10 M12 20V4 M19 20v-7' },
    ],
  },
  {
    group: 'Developers',
    items: [
      { href: '/dashboard/webhooks', label: 'Webhooks', icon: ICONS.link },
      { href: '/dashboard/api-keys', label: 'API keys', icon: ICONS.code },
    ],
  },
  {
    group: 'Workspace',
    items: [
      { href: '/dashboard/team', label: 'Team', icon: USERS },
      { href: '/dashboard/billing', label: 'Billing', icon: 'M3 6h18v12H3z M3 10h18' },
      { href: '/dashboard/settings', label: 'Settings', icon: ICONS.sliders },
    ],
  },
];

export default function Shell({ children }: { children: ReactNode }) {
  const session = useSession();
  const guest = localPreview && session === null;
  const tenantName = session?.tenantName ?? 'Preview workspace';
  const user = session?.user ?? { name: 'Guest preview', email: 'Sample workspace data' };
  const router = useRouter();
  const path = usePathname();
  const [nav, setNav] = useState(false);
  const [ws, setWs] = useState(false);
  const [promo, setPromo] = useState(true);

  useEffect(() => {
    if (session === null && !localPreview) router.replace('/login');
    else if (session && session.onboarded === false) router.replace('/onboarding');
  }, [session, router]);
  useEffect(() => {
    setNav(false);
  }, [path]);

  if (!session && !guest)
    return (
      <div className="db-boot" aria-busy="true">
        Loading…
      </div>
    );

  async function logout() {
    try {
      if (!guest) await api.logout();
    } catch {
      /* ignore */
    }
    clearSession();
    router.replace('/login');
  }

  return (
    <div className="db">
      <aside className={`db-side${nav ? ' open' : ''}`} aria-label="Dashboard">
        <div className="db-switch">
          <button
            type="button"
            className="db-ws"
            aria-expanded={ws}
            onClick={() => setWs((v) => !v)}
          >
            <span className="av">{tenantName[0]}</span>
            <strong>{tenantName}</strong>
            <Glyph d="M8 9l4-4 4 4 M8 15l4 4 4-4" size={15} />
          </button>
          <button
            type="button"
            className="db-fold"
            aria-label="Close menu"
            onClick={() => setNav(false)}
          >
            <Glyph d="M4 5h16v14H4z M9 5v14" size={18} />
          </button>
          {ws && (
            <div className="db-pop" role="menu">
              <p>Workspaces</p>
              <button type="button" role="menuitem" className="on">
                <Glyph d="M5 12l5 5 9-10" size={15} />
                {tenantName}
              </button>
              <hr />
              <Link href="/onboarding" role="menuitem">
                <Glyph d="M12 5v14 M5 12h14" size={15} />
                Create workspace
              </Link>
              <Link href="/dashboard/settings" role="menuitem">
                <Glyph d={ICONS.sliders} size={15} />
                Manage workspace
              </Link>
            </div>
          )}
        </div>
        <nav>
          {NAV.map((g) => (
            <div key={g.group}>
              <p>{g.group}</p>
              {g.items.map((i) => {
                const on = i.href === '/dashboard' ? path === i.href : path.startsWith(i.href);
                return (
                  <Link
                    key={i.href}
                    href={i.href}
                    className={on ? 'on' : ''}
                    aria-current={on ? 'page' : undefined}
                  >
                    <Glyph d={i.icon} size={17} />
                    {i.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        {promo && (
          <div className="db-promo">
            <button type="button" aria-label="Dismiss" onClick={() => setPromo(false)}>
              <Glyph d="M6 6l12 12 M18 6L6 18" size={14} />
            </button>
            <strong>Add an AI agent</strong>
            <p>Free includes 1 agent and 2 seats. Add more only when you need them.</p>
            <Link href="/dashboard/billing" className="btn btn-primary btn-sm">
              Go to billing
            </Link>
          </div>
        )}
        <Link href="/dev/api-log" className="db-dev">
          API call log<small>for the backend team</small>
        </Link>
        <div className="db-me">
          <span className="av">{user.name[0]}</span>
          <span>
            <strong>{user.name}</strong>
            <small>Free plan</small>
          </span>
        </div>
      </aside>
      {nav && (
        <button
          type="button"
          className="db-scrim"
          aria-label="Close menu"
          onClick={() => setNav(false)}
        />
      )}

      <div className="db-main">
        <header className="db-top">
          <button type="button" className="db-menu" aria-label="Menu" onClick={() => setNav(true)}>
            <Glyph d="M4 8h16 M4 16h16" size={20} />
          </button>
          <span className="spacer" />
          <InstallButton />
          <span className="db-user">
            <span className="av">{user.name[0]}</span>
            {user.email}
          </span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={logout}>
            Log out
          </button>
        </header>
        <main>
          <Tour />
          <NotificationsPrompt />
          {children}
        </main>
      </div>
    </div>
  );
}
