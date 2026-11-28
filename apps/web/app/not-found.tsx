import { PrimaryButton, SecondaryButton } from '@/components/Buttons';
import '@/components/marketing/mk.css';

export default function NotFound() {
  return (
    <main
      className="mk mk-hero"
      style={{ minHeight: '100svh', display: 'grid', alignContent: 'center' }}
    >
      <div className="mk-wrap">
        <p
          style={{
            margin: 0,
            fontSize: 'clamp(5rem, 16vw, 10rem)',
            fontWeight: 800,
            lineHeight: 0.9,
            letterSpacing: '-0.06em',
            color: 'var(--c-blue)',
          }}
        >
          404
        </p>
        <h1 style={{ marginTop: 12 }}>We can’t find that page</h1>
        <p className="sub">The link may be old, or the address may have a typo.</p>
        <div className="mk-actions">
          <PrimaryButton href="/">Go to homepage</PrimaryButton>
          <SecondaryButton href="/company/contact">Contact us</SecondaryButton>
        </div>
      </div>
    </main>
  );
}
