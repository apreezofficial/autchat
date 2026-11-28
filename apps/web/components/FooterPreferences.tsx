'use client';

import Link from 'next/link';
import { useState } from 'react';
import { PrimaryActionButton } from './Buttons';
import { Checkbox } from './ui/checkbox';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import styles from './Footer.module.css';

const categories = [
  {
    id: 'essential',
    label: 'Strictly necessary',
    description: 'Supports essential site features such as signing in. This setting is always on.',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    description: 'Allows us to measure site usage and see where the experience could improve.',
  },
  {
    id: 'measurement',
    label: 'Marketing measurement',
    description: 'Allows us to understand how well our campaigns perform.',
  },
  {
    id: 'personalization',
    label: 'Personalized marketing',
    description: 'Allows us to tailor marketing to your interests.',
  },
] as const;

const storageKey = 'autchat-cookie-preferences';

export function CookiePreferences() {
  const [choices, setChoices] = useState<string[]>([]);
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(false);

  function changeOpen(next: boolean) {
    if (next) {
      try {
        const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
        setChoices(
          categories
            .filter(({ id }) => Array.isArray(saved) && saved.includes(id))
            .map(({ id }) => id)
        );
      } catch {
        setChoices([]);
      }
      setError(false);
    }
    setOpen(next);
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(choices));
      setOpen(false);
    } catch {
      setError(true);
    }
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <button type="button" className={styles.cookieButton}>
          Manage cookies
        </button>
      </DialogTrigger>
      <DialogContent className={styles.preferences}>
        <div className={styles.preferencesHeading}>
          <DialogTitle>Cookie preferences</DialogTitle>
          <DialogClose className={styles.dismiss} aria-label="Close cookie preferences">
            ×
          </DialogClose>
        </div>
        <DialogDescription>
          Choose which optional cookie categories you allow on this device. You can update your
          choices anytime from the footer. Autchat currently has no optional trackers configured.
        </DialogDescription>
        <Link className={styles.policy} href="/company/privacy">
          Privacy policy
        </Link>
        <ul className={styles.categories}>
          {categories.map(({ id, label, description }) => (
            <li key={id}>
              <Checkbox
                id={`cookie-${id}`}
                aria-describedby={`cookie-description-${id}`}
                disabled={id === 'essential'}
                checked={id === 'essential' || choices.includes(id)}
                onCheckedChange={(checked) =>
                  setChoices((current) =>
                    checked === true ? [...current, id] : current.filter((choice) => choice !== id)
                  )
                }
              />
              <div>
                <label htmlFor={`cookie-${id}`}>{label}</label>
                <p id={`cookie-description-${id}`}>{description}</p>
              </div>
            </li>
          ))}
        </ul>
        {error && <p role="alert">Your browser blocked saving these preferences.</p>}
        <PrimaryActionButton className={styles.savePreferences} onClick={save}>
          Done
        </PrimaryActionButton>
      </DialogContent>
    </Dialog>
  );
}

export { LanguagePicker as SiteLanguage } from './LanguagePicker';
