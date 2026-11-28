import Link from 'next/link';
import Hero from '@/components/Hero';
import FeatureShowcase from '@/components/showcase/FeatureShowcase';

export default function Landing() {
  return (
    <>
      <Hero />
      <FeatureShowcase />

      <div className="plain">
        <section id="channels">
          <h2>Channels</h2>
          <p>
            Web widget, mobile SDK, WhatsApp, Telegram, Messenger, Instagram, SMS and email in one
            inbox.
          </p>
        </section>

        <section id="developers">
          <h2>For developers</h2>
          <p>
            REST API, signed webhooks, and SDKs for web, React Native, iOS, Android and your server.
          </p>
        </section>

        <section id="pricing">
          <h2>Pricing</h2>
          <p>Coming soon.</p>
        </section>
        <section id="status">
          <h2>Status</h2>
          <p>Coming soon.</p>
        </section>
        <section id="company">
          <h2>Company</h2>
          <p>Coming soon.</p>
        </section>

        <section>
          <h2>Ready to start?</h2>
          <Link href="/register">Create your account</Link>
        </section>
      </div>
    </>
  );
}
