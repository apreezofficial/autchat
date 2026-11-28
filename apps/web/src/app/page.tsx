import Link from 'next/link';

export default function Landing() {
  return (
    <main>
      <header>
        <strong>autchat</strong>{' '}
        <nav style={{ display: 'inline' }}>
          <a href="#features">Features</a> · <a href="#channels">Channels</a> · <a href="#developers">Developers</a> ·{' '}
          <Link href="/login">Log in</Link> · <Link href="/register">Get started</Link>
        </nav>
      </header>

      <section>
        <h1>Customer conversations, handled by AI and your team</h1>
        <p>
          One chat widget for your website and mobile app. Create AI agents for support, payments and sales,
          answer on WhatsApp and Telegram, and turn conversations into tickets automatically.
        </p>
        <Link href="/register">Start free</Link> · <Link href="/login">Log in</Link>
      </section>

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
        <p>Web widget, mobile SDK, WhatsApp, Telegram, Messenger, Instagram, SMS and email in one inbox.</p>
      </section>

      <section id="developers">
        <h2>For developers</h2>
        <p>REST API, signed webhooks, and SDKs for web, React Native, iOS, Android and your server.</p>
      </section>

      <section>
        <h2>Ready to start?</h2>
        <Link href="/register">Create your account</Link>
      </section>

      <footer>
        <small>© autchat</small>
      </footer>
    </main>
  );
}
