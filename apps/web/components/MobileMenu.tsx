'use client';

import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { MENUS } from '@/lib/nav';
import Icon from './Icon';
import './mobile-menu.css';

type View = { menu: string | null; cat: number | null };
const ROOT: View = { menu: null, cat: null };
const PRODUCTS = MENUS[0].id;

function Mark() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

type Props = {
  open: boolean;
  onClose: () => void;
  /** Translate a label. Defaults to identity. */
  t?: (s: string) => string;
  /** Language switcher shown in the footer. */
  langSlot?: ReactNode;
};

// Full-screen mobile menu with drill-down levels:
//   root -> (menu) -> category -> items + promo.  Products' categories sit directly on the root level.
export default function MobileMenu({ open, onClose, t = (s) => s, langSlot }: Props) {
  const [view, setView] = useState<View>(ROOT);

  useEffect(() => {
    if (!open) {
      setView(ROOT);
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.dataset.menuOpen = 'true';
    return () => {
      document.body.style.overflow = prev;
      delete document.documentElement.dataset.menuOpen;
    };
  }, [open]);

  const menu = MENUS.find((m) => m.id === view.menu);
  const category = menu && view.cat !== null ? menu.categories[view.cat] : undefined;

  const back = () => {
    if (category && menu && menu.id !== PRODUCTS) setView({ menu: menu.id, cat: null });
    else setView(ROOT);
  };

  const title = category ? category.label : menu ? menu.label : '';
  const tab = open ? 0 : -1;

  return (
    <div
      className={`mm${open ? ' open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={t('Menu')}
      aria-hidden={!open}
    >
      <div className="mm-top">
        <Link href="/" className="mm-brand" onClick={onClose} tabIndex={tab}>
          <Mark />
          <span>autchat</span>
        </Link>
        <button
          type="button"
          className="mm-x"
          aria-label={t('Close menu')}
          onClick={onClose}
          tabIndex={tab}
        >
          <Icon name="close" size={24} />
        </button>
      </div>

      <div className="mm-body" key={`${view.menu}-${view.cat}`}>
        {!menu && (
          <>
            <Link href="/pricing" className="mm-row plain" onClick={onClose} tabIndex={tab}>
              {t('Pricing')}
            </Link>
            <hr />
            <p className="mm-label">{t(MENUS[0].label)}</p>
            {MENUS[0].categories.map((c, i) => (
              <button
                key={c.label}
                type="button"
                className="mm-row"
                tabIndex={tab}
                onClick={() => setView({ menu: PRODUCTS, cat: i })}
              >
                <Icon name={c.icon} size={20} />
                <span>{t(c.label)}</span>
                <Icon name="chevron" size={16} />
              </button>
            ))}
            <hr />
            {MENUS.slice(1).map((m) => (
              <button
                key={m.id}
                type="button"
                className="mm-row plain"
                tabIndex={tab}
                onClick={() => setView({ menu: m.id, cat: null })}
              >
                <span>{t(m.label)}</span>
                <Icon name="chevron" size={16} />
              </button>
            ))}
          </>
        )}

        {menu && !category && (
          <>
            <button type="button" className="mm-back" onClick={back} tabIndex={tab}>
              <Icon name="chevron" size={16} />
              {t(title)}
            </button>
            {menu.categories.map((c, i) => (
              <button
                key={c.label}
                type="button"
                className="mm-row"
                tabIndex={tab}
                onClick={() => setView({ menu: menu.id, cat: i })}
              >
                <Icon name={c.icon} size={20} />
                <span>{t(c.label)}</span>
                <Icon name="chevron" size={16} />
              </button>
            ))}
            <Promo menu={menu} onClose={onClose} tab={tab} />
          </>
        )}

        {menu && category && (
          <>
            <button type="button" className="mm-back" onClick={back} tabIndex={tab}>
              <Icon name="chevron" size={16} />
              {t(title)}
            </button>
            {category.groups.map((g, gi) => (
              <div key={gi} className="mm-group">
                {g.label && <p className="mm-label">{t(g.label)}</p>}
                {g.items.map((it) => (
                  <Link
                    key={it.href}
                    href={it.href}
                    className="mm-item"
                    onClick={onClose}
                    tabIndex={tab}
                  >
                    <strong>
                      {t(it.title)}
                      {it.badge && <em>{t(it.badge)}</em>}
                    </strong>
                    <span lang="en">{it.desc}</span>
                  </Link>
                ))}
              </div>
            ))}
            <Promo menu={menu} onClose={onClose} tab={tab} />
          </>
        )}
      </div>

      <div className="mm-foot">
        <div className="mm-lang">
          {langSlot ?? (
            <span>
              <Icon name="globe" size={18} />
              EN
            </span>
          )}
        </div>
        <Link href="/login" className="mm-login" onClick={onClose} tabIndex={tab}>
          <Icon name="user" size={18} />
          {t('Log in')}
        </Link>
        <Link href="/register" className="btn btn-primary btn-sm" onClick={onClose} tabIndex={tab}>
          {t('Get started')}
        </Link>
      </div>
    </div>
  );
}

function Promo({
  menu,
  onClose,
  tab,
}: {
  menu: (typeof MENUS)[number];
  onClose: () => void;
  tab: number;
}) {
  return (
    <aside className="mm-promo" lang="en">
      <span className="eyebrow">{menu.promo.eyebrow}</span>
      <h3>{menu.promo.title}</h3>
      <p>{menu.promo.body}</p>
      <Link href={menu.promo.href} className="go" onClick={onClose} tabIndex={tab}>
        {menu.promo.cta}
      </Link>
    </aside>
  );
}
