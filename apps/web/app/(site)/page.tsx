import Link from 'next/link';
import Hero from '@/components/Hero';
import FeatureShowcase from '@/components/showcase/FeatureShowcase';
import { CtaBand, Features, Heading, Section, Visual } from '@/components/marketing/blocks';
import CodeTabs from '@/components/marketing/CodeTabs';
import '@/components/marketing/mk.css';
import { addOns, CURRENCY, premium } from '@/lib/pricing';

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
        <Section>
          <Heading
            center
            title="Four simple steps"
            lead="From a blank workspace to answering customers on every channel."
          />
        </Section>

        <div className="mk-stack">
          <section id="channels" className="mk-panel p0">
            <div className="mk-wrap in">
              <div>
                <h3>Connect every channel.</h3>
                <p>
                  Customers write wherever they already are. Your AI agents and your team answer
                  from one inbox, with the full history of each person.
                </p>
                <ul className="mk-chips">
                  {CHANNELS.map(([name, href]) => (
                    <li key={name}>
                      <Link href={href}>{name}</Link>
                    </li>
                  ))}
                </ul>
                <Link href="/products/team-inbox" className="mk-pbtn">
                  See the team inbox
                </Link>
              </div>
              <div className="vis">
                <Visual
                  spec={{
                    kind: 'list',
                    title: 'Inbox',
                    rows: [
                      {
                        title: 'Sarah K',
                        meta: 'Where is my order?',
                        chip: 'Web chat',
                        tone: 'good',
                      },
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
            </div>
          </section>

          <section className="mk-panel p1">
            <div className="mk-wrap in flip">
              <div>
                <h3>Let AI answer first.</h3>
                <p>
                  Train agents on your own pages and documents. They reply in seconds, say when they
                  are unsure, and hand the chat to a person with a full summary.
                </p>
                <Link href="/products/ai-agents" className="mk-pbtn">
                  Meet the AI agents
                </Link>
              </div>
              <div className="vis">
                <Visual
                  spec={{
                    kind: 'chat',
                    title: 'Web chat',
                    messages: [
                      { from: 'you', text: 'Where is my order?' },
                      {
                        from: 'ai',
                        text: 'It left the warehouse today and arrives Friday.',
                        tag: 'AI agent',
                      },
                      { from: 'you', text: 'Can I change the address?' },
                      { from: 'sys', text: 'Handed to Ada · summary attached' },
                    ],
                  }}
                />
              </div>
            </div>
          </section>

          <section id="developers" className="mk-panel p2">
            <div className="mk-wrap in">
              <div>
                <h3>Build on the API.</h3>
                <p>
                  A REST API, signed webhooks and SDKs for web, React Native, iOS, Android and your
                  server. Everything the dashboard does, you can do in code.
                </p>
                <Link href="/developers/documentation" className="mk-pbtn">
                  Read the docs
                </Link>
              </div>
              <div className="vis code">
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
            </div>
          </section>

          <section id="pricing" className="mk-panel p3">
            <div className="mk-wrap in flip">
              <div>
                <h3>Free to start. Pay for people.</h3>
                <p>
                  The platform, unlimited AI agents and team seats are free. Pay only if you want
                  live agents to cover your chats, or a premium feature.
                </p>
                <Link href="/pricing" className="mk-pbtn">
                  Try the pricing calculator
                </Link>
              </div>
              <div className="vis price">
                <p className="amt">
                  {CURRENCY}0<small>forever</small>
                </p>
                <ul>
                  {[...addOns, ...premium.slice(0, 3)].map((a) => (
                    <li key={a.id}>
                      <span>{a.name}</span>
                      <b>
                        {CURRENCY}
                        {a.monthly}
                        {'unit' in a ? ` / ${a.unit}` : ' / month'}
                      </b>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>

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
