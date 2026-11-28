import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';

export default function Landing() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />

        <div className="plain">
          <section id="features">
            <h2>Features</h2>
            <ul>
              <li>Multiple AI agents with their own tone, response time and knowledge</li>
              <li>Automatic ticket creation and human handoff</li>
              <li>Webhooks and custom tools for your own systems</li>
              <li>Email in and out, including sending documents</li>
              <li>Offline mode for mobile apps with the on-device AI SDK</li>
              <li>Team inbox, analytics and roles</li>
            </ul>
          </section>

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
              REST API, signed webhooks, and SDKs for web, React Native, iOS, Android and your
              server.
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

          <footer>
            <small>© autchat</small>
          </footer>
        </div>
      </main>
    </>
  );
}
