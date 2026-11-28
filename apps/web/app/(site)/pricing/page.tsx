import { PrimaryButton } from '@/components/Buttons';
import TextAnimate from '@/components/TextAnimate';

export const metadata = { title: 'Pricing · autchat' };

export default function Pricing() {
  return (
    <section style={{ maxWidth: 1000, margin: '0 auto', padding: '72px var(--gutter) 96px' }}>
      <TextAnimate
        as="h1"
        animation="slideUp"
        by="word"
        style={{
          margin: '0 0 16px',
          fontSize: 'clamp(2.25rem, 4.5vw, 3.75rem)',
          lineHeight: 1.05,
          letterSpacing: '-0.028em',
        }}
      >
        Pricing
      </TextAnimate>
      <p style={{ maxWidth: 560, fontSize: 20, lineHeight: 1.5, color: 'rgb(10 12 16 / 0.66)' }}>
        Plans are coming soon. Create an account to be first to know.
      </p>
      <div style={{ marginTop: 28 }}>
        <PrimaryButton href="/register">Get started</PrimaryButton>
      </div>
    </section>
  );
}
