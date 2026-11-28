'use client';

import { useState, useSyncExternalStore } from 'react';
import { locales, translate, type Locale } from '@/lib/navigation-locale';
import Icon from './Icon';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import styles from './Footer.module.css';

const key = 'autchat-language';
const changeEvent = 'autchat-language-change';
const options = Object.entries(locales) as [Locale, (typeof locales)[Locale]][];

function readLocale(): Locale {
  try {
    const saved = localStorage.getItem(key);
    if (saved && Object.hasOwn(locales, saved)) return saved as Locale;
  } catch {
    // The site remains usable when browser storage is unavailable.
  }
  return 'en-US';
}

function subscribe(callback: () => void) {
  window.addEventListener(changeEvent, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(changeEvent, callback);
    window.removeEventListener('storage', callback);
  };
}

let current: Locale | undefined;

export function useNavigationLocale() {
  const locale = useSyncExternalStore(
    subscribe,
    () => current ?? readLocale(),
    () => 'en-US' as const
  );
  return { locale, t: (label: string) => translate(locale, label) };
}

export function LanguagePicker({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const { locale, t } = useNavigationLocale();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const active = locales[locale];
  const normalize = (value: string) =>
    value
      .toLocaleLowerCase()
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '');
  const matches = options.filter(([code, option]) =>
    normalize(`${option.name} ${option.region} ${option.search} ${code}`).includes(
      normalize(query.trim())
    )
  );

  function select(next: Locale) {
    current = next;
    try {
      localStorage.setItem(key, next);
      current = undefined;
    } catch {
      // Keep the selection for this session when storage is blocked.
    }
    window.dispatchEvent(new Event(changeEvent));
    setOpen(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setQuery('');
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          className={className ?? styles.locale}
          aria-label={`${t('Select language')}: ${active.name} (${active.region})`}
        >
          <Icon name="globe" size={20} />
          {compact ? (
            locale.slice(0, 2).toUpperCase()
          ) : (
            <>
              {active.name} <span>{active.region}</span>
            </>
          )}
        </button>
      </DialogTrigger>
      <DialogContent className={styles.languagePanel} lang={locale}>
        <div className={styles.preferencesHeading}>
          <DialogTitle>{t('Select language')}</DialogTitle>
          <DialogClose className={styles.dismiss} aria-label={t('Close')}>
            ×
          </DialogClose>
        </div>
        <DialogDescription className={styles.languageSrOnly}>
          {t('Select language')}
        </DialogDescription>
        <ul className={styles.languageOptions}>
          {matches.map(([code, option]) => (
            <li key={code}>
              <button
                type="button"
                lang={code}
                aria-pressed={locale === code}
                onClick={() => select(code)}
              >
                <span>
                  {option.name}
                  <small>{option.region}</small>
                </span>
                {locale === code && <span aria-hidden="true">✓</span>}
              </button>
            </li>
          ))}
          {matches.length === 0 && <li role="status">{t('No languages found')}</li>}
        </ul>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('Search')}
          aria-label={t('Search')}
        />
      </DialogContent>
    </Dialog>
  );
}
