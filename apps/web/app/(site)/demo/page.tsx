import type { Metadata } from 'next';
import styles from './demo.module.css';

export const metadata: Metadata = {
  title: 'Inbox and notifications demo',
  description: 'See a customer send a message and a teammate reply from the autchat inbox.',
};

export default function DemoPage() {
  return (
    <section className={styles.page} aria-labelledby="demo-title">
      <h1 id="demo-title">From customer chat to inbox</h1>
      <p>Watch a simulated customer message, browser notification, and teammate reply.</p>
      <video
        aria-label="Autchat inbox and browser notifications demo"
        width={960}
        height={540}
        controls
        playsInline
        preload="none"
        poster="/demo/inbox-poster.webp"
      >
        <source src="/demo/inbox.mp4" type="video/mp4" />
        <a href="/demo/inbox.mp4">Download the demo video</a>
      </video>
      <details>
        <summary>Read the walkthrough</summary>
        <ol>
          <li>Maya opens the chat widget and sends “Where’s my order?”</li>
          <li>
            A teammate viewing the dashboard sees a simulated browser notification for Maya’s
            message.
          </li>
          <li>
            The teammate opens the Inbox, reads the message, and replies “It’s on its way and should
            arrive Friday.”
          </li>
          <li>Maya sees the reply in the chat widget.</li>
        </ol>
      </details>
    </section>
  );
}
