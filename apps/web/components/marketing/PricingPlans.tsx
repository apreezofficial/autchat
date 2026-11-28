'use client';

import { useState } from 'react';
import { PrimaryButton, SecondaryButton } from '@/components/Buttons';
import TextAnimate from '@/components/TextAnimate';
import { comparison, plans } from '@/lib/pricing';
import styles from '@/app/(site)/marketing.module.css';

export default function PricingPlans() {
  const [annual, setAnnual] = useState(false);

  return (
    <article className={styles.page}>
      <header className={styles.hero}>
        <TextAnimate as="h1">Pricing</TextAnimate>
        <p>
          Compare ways to set up customer support with autchat. Prices and plan details below are
          placeholders.
        </p>
      </header>
      <div className={styles.toggle} role="group" aria-label="Billing interval">
        <button type="button" aria-pressed={!annual} onClick={() => setAnnual(false)}>
          Monthly
        </button>
        <button type="button" aria-pressed={annual} onClick={() => setAnnual(true)}>
          Annual
        </button>
      </div>
      <div className={styles.grid}>
        {plans.map((plan) => {
          const price = annual ? plan.annual : plan.monthly;
          return (
            <section className={styles.card} key={plan.name}>
              <h2>{plan.name}</h2>
              <p>{plan.description}</p>
              <p aria-live="polite">
                <strong>{price === null ? 'Custom quote' : `$${price} USD / month`}</strong>
              </p>
              {annual && price !== null && <p>Draft annual total: ${price * 12} USD</p>}
              {price === null ? (
                <SecondaryButton href={plan.href}>Contact sales</SecondaryButton>
              ) : (
                <PrimaryButton href={plan.href}>Get started</PrimaryButton>
              )}
            </section>
          );
        })}
      </div>
      <section className={styles.section}>
        <TextAnimate as="h2">Compare plans</TextAnimate>
        <div className={styles.table} role="region" aria-label="Plan comparison" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">Area</th>
                {plans.map(({ name }) => (
                  <th scope="col" key={name}>
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparison.map(([label, ...values]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {values.map((value) => (
                    <td key={value}>{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section>
        <TextAnimate as="h2">Pricing questions</TextAnimate>
        <details>
          <summary>What does annual billing show?</summary>
          <p>The sample monthly equivalent and the total for the year.</p>
        </details>
        <details>
          <summary>Can I purchase at these prices?</summary>
          <p>
            These values are for planning. Final billing terms will be confirmed before purchase.
          </p>
        </details>
        <details>
          <summary>What should I bring to an Enterprise discussion?</summary>
          <p>
            List your channels, support team size, and requirements for access and data retention.
          </p>
        </details>
      </section>
    </article>
  );
}
