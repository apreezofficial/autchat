'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { DarkPill, OutlinePill } from './Pills';

const PRODUCTS = [
  {
    title: 'AI Agents',
    body: 'Support, payments and sales agents with their own tone, speed and knowledge.',
    href: '/#features',
  },
  {
    title: 'Team Inbox',
    body: 'One inbox for every channel, with tickets, handoff and notes.',
    href: '/#features',
  },
  {
    title: 'Channels',
    body: 'Web, mobile, WhatsApp, Telegram, email and more through one widget.',
    href: '/#channels',
  },
  {
    title: 'SDKs and API',
    body: 'Web, React Native, iOS and Android SDKs, signed webhooks and a REST API.',
    href: '/#developers',
  },
];

const LINKS = [
  { label: 'Pricing', href: '/#pricing' },
  { label: 'Docs', href: '/#developers' },
  { label: 'Status', href: '/#status' },
  { label: 'Company', href: '/#company' },
];

function Logo() {
  return (
    <svg
      className="orbit-draw"
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        data-orbit-arc
        pathLength="1"
        d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 2.3-.25 3.3-.7l3.7.9-.9-3.4A8.5 8.5 0 0 0 12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle data-orbit-dot cx="12" cy="12" r="1.9" fill="currentColor" />
    </svg>
  );
}

export default function Navbar() {
  const [menu, setMenu] = useState(false);
  const [mobile, setMobile] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenu(false);
        setMobile(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, []);

  return (
    <header className="hdr" ref={ref}>
      <div className="hdr-in">
        <Link href="/" className="brand" aria-label="autchat home">
          <Logo />
          <span>autchat</span>
        </Link>

        <nav className="mainnav" aria-label="Main">
          <ul>
            <li>
              <button
                type="button"
                className="navlink"
                aria-expanded={menu}
                aria-controls="mega-products"
                onClick={() => setMenu(!menu)}
              >
                Products
                <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path
                    d="M5 7.5 10 12.5 15 7.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </li>
            {LINKS.map((l) => (
              <li key={l.label}>
                <Link className="navlink" href={l.href}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hdr-cta">
          <OutlinePill href="/login" className="hide-m">
            Log in
          </OutlinePill>
          <DarkPill href="/register">Get started</DarkPill>
          <button
            type="button"
            className="burger"
            aria-label="Menu"
            aria-expanded={mobile}
            onClick={() => setMobile(!mobile)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {mobile ? (
                <path
                  d="M6 6l12 12M18 6 6 18"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M4 8h16M4 16h16"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      <div className={`scrim${menu ? ' open' : ''}`} aria-hidden="true" />
      <div id="mega-products" className={`mega${menu ? ' open' : ''}`} aria-hidden={!menu}>
        <div className="mega-in">
          <ul>
            {PRODUCTS.map((p) => (
              <li key={p.title}>
                <Link href={p.href} tabIndex={menu ? 0 : -1} onClick={() => setMenu(false)}>
                  <strong>{p.title}</strong>
                  <small>{p.body}</small>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={`mobile${mobile ? ' open' : ''}`}>
        {PRODUCTS.map((p) => (
          <Link key={p.title} className="ml" href={p.href} onClick={() => setMobile(false)}>
            {p.title}
          </Link>
        ))}
        {LINKS.map((l) => (
          <Link key={l.label} className="ml" href={l.href} onClick={() => setMobile(false)}>
            {l.label}
          </Link>
        ))}
        <div className="row">
          <OutlinePill href="/login">Log in</OutlinePill>
          <DarkPill href="/register">Get started</DarkPill>
        </div>
      </div>
    </header>
  );
}
