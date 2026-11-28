import PixelHeading from './PixelHeading';
import { DarkPill, OutlinePill } from './Pills';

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
                stroke="rgb(22 29 51 / 0.05)"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-grid)" />
        </svg>
        <div className="hero-fade" aria-hidden="true" />

        <div className="hero-copy-wrap">
          <div className="hero-copy">
            <div className="cursor" aria-hidden="true">
              <span className="dot" />
              <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
                <path d="M1 1l14 5.5-5.8 2.2L6.8 15 1 1Z" fill="#2f5bff" />
              </svg>
            </div>

            <PixelHeading lines={['Conversations handled by', 'AI and your team']} />
            <p className="sub">
              One chat widget for your website and mobile app. AI agents for support, payments and
              sales, with WhatsApp, Telegram and email in the same inbox.
            </p>
            <div className="hero-actions">
              <DarkPill href="/register">Get started</DarkPill>
              <OutlinePill href="/login">Log in</OutlinePill>
            </div>
          </div>
        </div>

        <div className="stage">
          <div className="mock" aria-hidden="true">
            <div className="mock-h">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 2.3-.25 3.3-.7l3.7.9-.9-3.4A8.5 8.5 0 0 0 12 3.5Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <circle cx="12" cy="12" r="1.9" fill="currentColor" />
              </svg>
              Support
            </div>
            <div className="mock-b">
              <div className="bub a">Hi! How can we help today?</div>
              <div className="bub v">Where is my refund?</div>
              <div className="bub a">
                Checking your order now. I have raised ticket #1042 and sent you a confirmation
                email.
              </div>
            </div>
            <div className="mock-f">
              <span>Write a message…</span>
              <span>↑</span>
            </div>
          </div>
          <div className="stage-shadow" aria-hidden="true" />
        </div>

        <div className="chips">
          <b>WORKS WITH</b>
          <span>WhatsApp</span>
          <span>Telegram</span>
          <span>Messenger</span>
          <span>Instagram</span>
          <span>SMS</span>
          <span>Email</span>
        </div>
      </div>
    </section>
  );
}
