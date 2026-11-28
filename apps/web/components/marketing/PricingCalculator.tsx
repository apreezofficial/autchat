'use client';

import { useMemo, useState } from 'react';
import { PrimaryButton, SecondaryButton } from '../Buttons';
import { ANNUAL_MONTHS, CURRENCY, PRICES_ARE_PLACEHOLDERS, addOns, premium } from '@/lib/pricing';

function Stepper({
  label,
  value,
  onStep,
}: {
  label: string;
  value: number;
  onStep: (delta: number) => void;
}) {
  return (
    <div className="mk-step" role="group" aria-label={label}>
      <button
        type="button"
        aria-label={`Fewer ${label}`}
        onClick={() => onStep(-1)}
        disabled={value === 0}
      >
        −
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label={`More ${label}`} onClick={() => onStep(1)}>
        +
      </button>
    </div>
  );
}

// Interactive price builder: start at $0, add only what you need.
export default function PricingCalculator() {
  const [annual, setAnnual] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({ live: 0 });
  const [picked, setPicked] = useState<string[]>([]);

  const factor = annual ? ANNUAL_MONTHS / 12 : 1;
  const lines = useMemo(() => {
    const rows: { label: string; amount: number }[] = [];
    addOns.forEach(
      (a) =>
        counts[a.id] > 0 &&
        rows.push({
          label: `${counts[a.id]} ${a.unit}s of ${a.name.toLowerCase()}`,
          amount: a.monthly * counts[a.id],
        })
    );
    premium
      .filter((p) => picked.includes(p.id))
      .forEach((p) => rows.push({ label: p.name, amount: p.monthly }));
    return rows;
  }, [counts, picked]);
  const monthly = lines.reduce((n, l) => n + l.amount, 0) * factor;

  return (
    <div className="mk-calc">
      <div className="mk-calc-main">
        <div className="mk-bill" role="group" aria-label="Billing period">
          <button type="button" aria-pressed={!annual} onClick={() => setAnnual(false)}>
            Monthly
          </button>
          <button type="button" aria-pressed={annual} onClick={() => setAnnual(true)}>
            Yearly <em>2 months free</em>
          </button>
        </div>

        <h3>Add what you need</h3>
        {addOns.map((a) => (
          <div className="mk-line" key={a.id}>
            <div>
              <strong>{a.name}</strong>
              <span>{a.blurb}</span>
              <small>
                {CURRENCY}
                {(a.monthly * factor).toFixed((a.monthly * factor) % 1 ? 2 : 0)} per {a.unit} · AI
                agents and seats stay free
              </small>
            </div>
            <Stepper
              label={`${a.unit}s per month`}
              value={counts[a.id]}
              onStep={(d) =>
                setCounts((c) => ({
                  ...c,
                  [a.id]: Math.min(2000, Math.max(0, c[a.id] + d * a.step)),
                }))
              }
            />
          </div>
        ))}

        <h3>Premium features</h3>
        {premium.map((p) => {
          const on = picked.includes(p.id);
          return (
            <label className={`mk-line pick${on ? ' on' : ''}`} key={p.id}>
              <input
                type="checkbox"
                checked={on}
                onChange={() =>
                  setPicked((cur) =>
                    cur.includes(p.id) ? cur.filter((x) => x !== p.id) : [...cur, p.id]
                  )
                }
              />
              <span className="box" aria-hidden="true">
                {on ? '✓' : ''}
              </span>
              <div>
                <strong>{p.name}</strong>
                <span>{p.blurb}</span>
              </div>
              <b>
                {CURRENCY}
                {(p.monthly * factor).toFixed((p.monthly * factor) % 1 ? 2 : 0)}
                <small>/mo</small>
              </b>
            </label>
          );
        })}
      </div>

      <aside className="mk-total" aria-label="Your estimate">
        <p className="eyebrow">Your estimate</p>
        <p className="amount">
          <span>
            {CURRENCY}
            {monthly % 1 ? monthly.toFixed(2) : monthly}
          </span>
          <small>/month{annual ? ', billed yearly' : ''}</small>
        </p>
        <ul>
          <li>
            <span>Free plan</span>
            <b>{CURRENCY}0</b>
          </li>
          {lines.map((l) => (
            <li key={l.label}>
              <span>{l.label}</span>
              <b>
                {CURRENCY}
                {(l.amount * factor).toFixed((l.amount * factor) % 1 ? 2 : 0)}
              </b>
            </li>
          ))}
        </ul>
        <PrimaryButton href="/register">Start free</PrimaryButton>
        <SecondaryButton href="/company/contact">Talk to us</SecondaryButton>
        {PRICES_ARE_PLACEHOLDERS && (
          <p className="note">
            Prices shown are placeholders until launch. You are never charged without confirming.
          </p>
        )}
      </aside>
    </div>
  );
}
