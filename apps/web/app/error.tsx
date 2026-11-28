'use client';

import { PrimaryActionButton, SecondaryButton } from '@/components/Buttons';
import '@/components/marketing/mk.css';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main
      className="mk mk-hero"
      style={{ minHeight: '100svh', display: 'grid', alignContent: 'center' }}
    >
      <div className="mk-wrap">
        <span className="mk-eyebrow">
          <i style={{ background: 'var(--c-orange)' }} />
          Something went wrong
        </span>
        <h1>This page couldn’t load</h1>
        <p className="sub">
          It’s probably a hiccup on our side. Try again, or head back to the homepage.
        </p>
        <div className="mk-actions">
          <PrimaryActionButton onClick={reset}>Try again</PrimaryActionButton>
          <SecondaryButton href="/">Go to homepage</SecondaryButton>
        </div>
      </div>
    </main>
  );
}
