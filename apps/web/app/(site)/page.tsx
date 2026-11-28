import Link from 'next/link';
import Hero from '@/components/Hero';
import FeatureShowcase from '@/components/showcase/FeatureShowcase';
import { CtaBand, Features, Heading, Section, Visual } from '@/components/marketing/blocks';
import CodeTabs from '@/components/marketing/CodeTabs';
import { ServiceStatus } from '@/components/marketing/LivePages';
import '@/components/marketing/mk.css';
import { addOns, CURRENCY, freeIncludes, premium } from '@/lib/pricing';

const CHANNELS: [string, string][] = [
  ['Web widget', '/products/web-widget'],
  ['Mobile SDK', '/products/mobile-sdk'],
  ['WhatsApp', '/products/whatsapp'],
  ['Telegram', '/products/telegram'],
  ['Messenger', '/products/meta-channels'],
  ['Instagram', '/products/meta-channels'],
  ['SMS', '/products/sms'],
  ['Email', '/products/email-support'],
];

export default function Landing() {
  return (
    <>
      <Hero />
      <FeatureShowcase />

      <div className="mk">
        <Section id="channels">
          <div className="mk-split">
            <div>
              <Heading
                title="Every channel in one inbox"
                lead="Customers write wherever they already are. Your AI agents and your team answer from one place, with the full history of each person."
              />
              <ul className="mk-chips">
                {CHANNELS.map(([name, href]) => (
                  <li key={name}>
                    <Link href={href}>{name}</Link>
                  </li>
                ))}
              </ul>
              <p>
                <Link href="/products/team-inbox" className="mk-more">
                  See the team inbox
                </Link>
              </p>
            </div>
            <Visual
              spec={{
                kind: 'list',
                title: 'Inbox',
                rows: [
                  { title: 'Sarah K', meta: 'Where is my order?', chip: 'Web chat', tone: 'good' },
                  {
                    title: 'James L',
                    meta: 'Can I change my address?',
                    chip: 'WhatsApp',
                    tone: 'good',
                  },
                  {
                    title: 'Amir H',
                    meta: 'Refund for a failed payment',
                    chip: 'Telegram',
                    tone: 'warn',
                  },
                  {
                    title: 'Ngozi O',
                    meta: 'Do you ship abroad?',
                    chip: 'Instagram',
                    tone: 'good',
                  },
                ],
              }}
            />
          </div>
        </Section>

        <Section id="developers" tint>
          <div className="mk-split">
            <div>
              <Heading
                title="Built for developers"
                lead="A REST API, signed webhooks and SDKs for web, React Native, iOS, Android and your server. Everything the dashboard does, you can do in code."
              />
              <Features
                items={[
                  ['code', 'REST API', 'Conversations, contacts, tickets and agents.'],
                  ['link', 'Signed webhooks', 'Retried automatically and replayable.'],
                  ['phone', 'Mobile SDKs', 'Works offline and syncs on reconnect.'],
                ]}
              />
              <p>
                <Link href="/developers/documentation" className="mk-more">
                  Read the docs
                </Link>
              </p>
            </div>
            <CodeTabs
              tabs={[
                {
                  label: 'Send a message',
                  code: `curl -X POST https://api.autchat.com/v1/conversations/conv_123/messages \\\n  -H "Authorization: Bearer $AUTCHAT_SECRET_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{ "text": "Your order ships today." }'`,
                },
                {
                  label: 'Verify a webhook',
                  code: `import { createHmac, timingSafeEqual } from 'node:crypto';\n\nexport function matches(secret, timestamp, rawBody, hex) {\n  const mac = createHmac('sha256', secret)\n    .update(timestamp + '.' + rawBody)\n    .digest();\n  return timingSafeEqual(mac, Buffer.from(hex, 'hex'));\n}`,
                },
              ]}
            />
          </div>
        </Section>

        <Section id="pricing">
          <Heading
            center
            title="Free to start. Pay only for extras."
            lead={`Every account includes ${freeIncludes.agents} AI agent and ${freeIncludes.seats} seats. Add more only when you grow.`}
          />
          <div className="mk-grid">
            {[...addOns, ...premium.slice(0, 2)].map((a) => (
              <article key={a.id} className="mk-card">
                <h3>{a.name}</h3>
                <p>{a.blurb}</p>
                <strong>
                  {CURRENCY}
                  {a.monthly} / month
                </strong>
              </article>
            ))}
          </div>
          <p className="mk-center">
            <Link href="/pricing" className="mk-more">
              Try the pricing calculator
            </Link>
          </p>
        </Section>

        <Section id="status" tint>
          <Heading
            center
            title="Status you can check"
            lead="Live health of the API, widget, channels and AI agents."
          />
          <ServiceStatus />
          <p className="mk-center">
            <Link href="/developers/status" className="mk-more">
              Open the status page
            </Link>
          </p>
        </Section>

        <Section id="company">
          <Heading center title="Why we are building this" />
          <Features
            items={[
              [
                'bulb',
                'Fast replies',
                'Speed matters more than clever words, so AI answers first and people take over fast.',
              ],
              [
                'shield',
                'Honest AI',
                'Agents say when they are unsure and hand over instead of guessing.',
              ],
              [
                'life',
                'Fair pricing',
                'The platform is free. You pay for extras you actually use.',
              ],
            ]}
          />
          <p className="mk-center">
            <Link href="/company/about" className="mk-more">
              About autchat
            </Link>
            {' · '}
            <Link href="/company/security" className="mk-more">
              Security
            </Link>
          </p>
        </Section>

        <CtaBand
          title="Ready to start?"
          body="Create your account in a couple of minutes. No card needed."
        />
      </div>
    </>
  );
}
