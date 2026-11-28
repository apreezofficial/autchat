import Link from 'next/link';
import Hero from '@/components/Hero';
import FeatureShowcase from '@/components/showcase/FeatureShowcase';
import TextAnimate from '@/components/TextAnimate';

export default function Landing() {
  return (
    <>
      <Hero />
      <FeatureShowcase />

      <div className="plain">
        <section id="channels">
          <TextAnimate as="h2" animation="slideUp" by="word">
            Channels
          </TextAnimate>
          <p>
            Web widget, mobile SDK, WhatsApp, Telegram, Messenger, Instagram, SMS and email in one
            inbox.
          </p>
        </section>

        <section id="developers">
          <TextAnimate as="h2" animation="slideUp" by="word">
            For developers
          </TextAnimate>
          <p>
            REST API, signed webhooks, and SDKs for web, React Native, iOS, Android and your server.
          </p>
        </section>

        <section id="pricing">
          <TextAnimate as="h2" animation="slideUp" by="word">
            Pricing
          </TextAnimate>
          <p>Coming soon.</p>
        </section>
        <section id="status">
          <TextAnimate as="h2" animation="slideUp" by="word">
            Status
          </TextAnimate>
          <p>Coming soon.</p>
        </section>
        <section id="company">
          <TextAnimate as="h2" animation="slideUp" by="word">
            Company
          </TextAnimate>
          <p>Coming soon.</p>
        </section>

        <section>
          <TextAnimate as="h2" animation="slideUp" by="word">
            Ready to start?
          </TextAnimate>
          <Link href="/register">Create your account</Link>
        </section>
      </div>
    </>
  );
}
