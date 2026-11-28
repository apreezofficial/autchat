import type { Metadata } from 'next';
import { PrimaryButton } from '@/components/Buttons';
import { CtaBand, Faq, Heading, Hero, Section } from '@/components/marketing/blocks';
import PricingCalculator from '@/components/marketing/PricingCalculator';
import { CURRENCY, PRICES_ARE_PLACEHOLDERS, faqs, freeIncludes, included } from '@/lib/pricing';
import '@/components/marketing/mk.css';

export const metadata: Metadata = {
  title: 'Pricing · autchat',
  description:
    'autchat is free to use. Pay only for extra AI agents, extra seats and a few premium features.',
};

export default function Pricing() {
  return (
    <div className="mk">
      <Hero
        eyebrow="Pricing"
        title="Free to start. Pay only for extras."
        sub="The whole platform is free. You only pay if you want more AI agents, more seats or a premium feature."
        actions={false}
      >
        <div className="mk-actions">
          <PrimaryButton href="/register">Start free</PrimaryButton>
        </div>
      </Hero>

      <Section>
        <div className="mk-free">
          <div>
            <span className="mk-eyebrow">
              <i />
              Free plan
            </span>
            <p className="big">
              {CURRENCY}0<small>forever</small>
            </p>
            <p className="mk-lead" style={{ margin: 0 }}>
              Including {freeIncludes.agents} AI agent and {freeIncludes.seats} seats. No trial
              clock and no card needed.
            </p>
          </div>
          <ul className="mk-incl">
            {included.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tint>
        <Heading
          title="Need more? Build your own plan"
          lead="Add only what you need. Everything stays free until you do."
        />
        <PricingCalculator />
        {PRICES_ARE_PLACEHOLDERS && (
          <p className="mk-callout warn" style={{ marginTop: 24 }}>
            All prices and free limits on this page are placeholders until launch.
          </p>
        )}
      </Section>

      <Section>
        <Heading title="Questions" center />
        <Faq items={faqs} />
      </Section>
      <CtaBand
        title="Start free in minutes"
        body="Create your workspace, add the widget, and answer your first customer today."
      />
    </div>
  );
}
