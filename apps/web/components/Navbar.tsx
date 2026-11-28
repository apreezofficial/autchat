'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { MENUS } from '@/lib/nav';
import Icon from './Icon';
import './navbar.css';

function Logo() {
  return (
    <svg
      className="orbit-draw"
      width="30"
      height="30"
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
  const [open, setOpen] = useState<string | null>(null);
  const [last, setLast] = useState(MENUS[0].id);
  const [cat, setCat] = useState(0);
  const [mobile, setMobile] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(null);
        setMobile(false);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, []);

  function toggle(id: string) {
    if (open === id) {
      setOpen(null);
      return;
    }
    setOpen(id);
    setLast(id);
    setCat(0);
  }

  const menu = MENUS.find((m) => m.id === last) ?? MENUS[0];
  const category = menu.categories[Math.min(cat, menu.categories.length - 1)];
  const close = () => {
    setOpen(null);
    setMobile(false);
  };

  return (
    <header className="nb" ref={ref}>
      <div className="nb-in">
        <Link href="/" className="nb-brand" aria-label="autchat home">
          <Logo />
          <span>autchat</span>
        </Link>

        <nav aria-label="Main">
          <ul className="nb-menu">
            <li>
              <Link href="/pricing" className="nb-link">
                Pricing
              </Link>
            </li>
            {MENUS.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  className="nb-link"
                  aria-expanded={open === m.id}
                  aria-controls="nb-panel"
                  onClick={() => toggle(m.id)}
                >
                  {m.label} <Icon name="chevron" size={16} />
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nb-right">
          <Link
            href="/products/ai-agents"
            className="btn btn-secondary on-dark btn-sm nb-ask hide-m"
          >
            <Icon name="sparkle" size={18} />
            Ask AI
          </Link>
          <Link href="/" className="nb-ico hide-m" aria-label="Language: English">
            <Icon name="globe" size={20} />
            EN
          </Link>
          <Link href="/login" className="nb-ico hide-m">
            <Icon name="user" size={20} />
            Log in
          </Link>
          <Link href="/register" className="btn btn-primary btn-sm">
            Get started
          </Link>
          <button
            type="button"
            className="nb-burger"
            aria-label="Menu"
            aria-expanded={mobile}
            onClick={() => setMobile(!mobile)}
          >
            <Icon name={mobile ? 'close' : 'menu'} size={22} />
          </button>
        </div>
      </div>

      <div className={`nb-scrim${open ? ' open' : ''}`} aria-hidden="true" />
      <div id="nb-panel" className={`nb-panel${open ? ' open' : ''}`} aria-hidden={!open}>
        <div className="nb-box">
          <div className="nb-cats" role="tablist" aria-label={`${menu.label} categories`}>
            {menu.categories.map((c, i) => (
              <button
                key={c.label}
                type="button"
                role="tab"
                className="nb-cat"
                aria-selected={i === cat}
                onMouseEnter={() => setCat(i)}
                onFocus={() => setCat(i)}
                onClick={() => setCat(i)}
              >
                <Icon name={c.icon} size={20} />
                {c.label}
              </button>
            ))}
          </div>

          <div className="nb-items" role="tabpanel">
            {category.groups.map((g, gi) => (
              <div className="nb-group" key={gi}>
                {g.label && <p className="nb-glabel">{g.label}</p>}
                <div className="nb-grid">
                  {g.items.map((it) => (
                    <Link
                      key={it.href}
                      href={it.href}
                      className="nb-item"
                      tabIndex={open ? 0 : -1}
                      onClick={close}
                    >
                      <strong>
                        {it.title}
                        {it.badge && <span className="nb-badge">{it.badge}</span>}
                      </strong>
                      <span className="d">{it.desc}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <aside className="nb-promo">
            <div className="nb-promo-top">
              <span>{menu.promo.eyebrow}</span>
              <Link
                href={menu.promo.href}
                onClick={close}
                aria-label={menu.promo.cta}
                tabIndex={open ? 0 : -1}
              >
                <Icon name="arrow" size={18} />
              </Link>
            </div>
            <div
              className="nb-promo-img"
              role="img"
              aria-label=""
              style={{
                backgroundImage: `url(${menu.promo.image}), radial-gradient(120% 90% at 50% 35%, rgb(90 70 220 / 0.45), transparent 70%)`,
              }}
            />
            <h3>{menu.promo.title}</h3>
            <p>{menu.promo.body}</p>
            <Link href={menu.promo.href} className="btn" tabIndex={open ? 0 : -1} onClick={close}>
              {menu.promo.cta}
            </Link>
          </aside>
        </div>
      </div>

      <div className={`nb-mobile${mobile ? ' open' : ''}`}>
        <Link href="/pricing" className="top" onClick={close}>
          Pricing
        </Link>
        {MENUS.map((m) => (
          <details key={m.id}>
            <summary>
              {m.label}
              <Icon name="chevron" size={18} />
            </summary>
            {m.categories.map((c) => (
              <div key={c.label}>
                <p className="m-cat">{c.label}</p>
                {c.groups
                  .flatMap((g) => g.items)
                  .map((it) => (
                    <Link key={it.href} href={it.href} className="m-link" onClick={close}>
                      {it.title}
                    </Link>
                  ))}
              </div>
            ))}
          </details>
        ))}
        <div className="m-row">
          <Link href="/login" className="btn btn-secondary on-dark btn-sm nb-ask" onClick={close}>
            Log in
          </Link>
          <Link href="/register" className="btn btn-primary btn-sm" onClick={close}>
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
