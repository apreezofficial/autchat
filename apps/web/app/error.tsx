'use client';

import { PrimaryActionButton, SecondaryButton } from '@/components/Buttons';
import styles from './(site)/marketing.module.css';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className={styles.page}>
      <h1>This page couldn’t load</h1>
      <p>Try again or return to the homepage.</p>
      <PrimaryActionButton onClick={reset}>Try again</PrimaryActionButton>{' '}
      <SecondaryButton href="/">Go to homepage</SecondaryButton>
    </main>
  );
}
