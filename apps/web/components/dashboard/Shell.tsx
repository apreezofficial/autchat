'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { api } from '@/lib/api';
import { clearSession, useSession } from '@/lib/session';
import InstallButton from '../pwa/InstallButton';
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
  const router = useRouter();
  const path = usePathname();
  const [nav, setNav] = useState(false);

  useEffect(() => {
    if (session === null) router.replace('/login');
    else if (session && session.onboarded === false) router.replace('/onboarding');
  }, [session, router]);
  useEffect(() => {
    setNav(false);
  }, [path]);

  if (!session)
    return (
      <div className="db-boot" aria-busy="true">
        Loading…
      </div>
    );

  async function logout() {
    try {
      await api.logout();
    } catch {
      /* ignore */
    }
    clearSession();
    router.replace('/login');
  }

  return (
    <div className="db">
      <aside className={`db-side${nav ? ' open' : ''}`} aria-label="Dashboard">
        <Link href="/dashboard" className="db-brand">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 2.3-.25 3.3-.7l3.7.9-.9-3.4A8.5 8.5 0 0 0 12 3.5Z"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <circle cx="12" cy="12" r="1.9" fill="currentColor" />
          </svg>
          autchat
        </Link>
        <div className="db-tenant">
          <span className="av">{session.tenantName[0]}</span>
          <span>
            <strong>{session.tenantName}</strong>
            <small>Growth plan</small>
          </span>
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
        <Link href="/dev/api-log" className="db-dev">
          API call log<small>for the backend team</small>
        </Link>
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
            <span className="av">{session.user.name[0]}</span>
            {session.user.email}
          </span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={logout}>
            Log out
          </button>
        </header>
        <main>
          <NotificationsPrompt />
          {children}
        </main>
      </div>
    </div>
  );
}
