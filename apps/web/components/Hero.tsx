import PixelHeading from './PixelHeading';
import { PrimaryButton, SecondaryButton } from './Buttons';

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-frame">
        <span className="handle l" aria-hidden="true" />
        <span className="handle r" aria-hidden="true" />
        <svg className="hero-grid" aria-hidden="true">
          <defs>
            <pattern id="hero-grid" width="34.444" height="39.0847" patternUnits="userSpaceOnUse">
              <path
                d="M0.237 0V39.0847M0 0.216H34.444"
                fill="none"
                strokeWidth="0.430556"
                stroke="rgb(255 255 255 / 0.05)"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-grid)" />
        </svg>
        <div className="hero-glow" aria-hidden="true" />

        <div className="hero-copy-wrap">
          <div className="hero-copy">
            <div className="cursor" aria-hidden="true">
              <span className="dot" />
              <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
                <path d="M1 1l14 5.5-5.8 2.2L6.8 15 1 1Z" fill="#1d71ea" />
              </svg>
            </div>

            <PixelHeading lines={['Conversations handled by', 'AI and your team']} />
            <p className="sub">
              One chat widget for your website and mobile app. AI agents for support, payments and
              sales, with WhatsApp, Telegram and email in the same inbox.
            </p>
            <div className="hero-actions">
              <PrimaryButton href="/register">Get started</PrimaryButton>
              <SecondaryButton href="/login" dark>
                Log in
              </SecondaryButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
