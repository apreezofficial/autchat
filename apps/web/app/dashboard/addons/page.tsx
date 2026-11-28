'use client';

import { useState } from 'react';
import { PageHead } from '@/components/dashboard/ui';
import { api } from '@/lib/api';
import { addOns, CURRENCY, premium } from '@/lib/pricing';

const CARDS = [
  ...addOns.map((a) => ({
    id: a.id,
    name: a.name,
    blurb: a.blurb,
    price: `${CURRENCY}${a.monthly} / ${a.unit} / month`,
    tone: a.id === 'agent' ? 'blue' : 'lime',
  })),
  ...premium.map((p, i) => ({
    id: p.id,
    name: p.name,
    blurb: p.blurb,
    price: `${CURRENCY}${p.monthly} / month`,
    tone: ['orange', 'stone', 'blue', 'lime', 'orange'][i % 5],
  })),
];
const MARK: Record<string, string> = {
  agent: 'AI',
  seat: '+1',
  offline: '↯',
  sso: '⚿',
  audit: '☰',
  analytics: '▥',
  brand: '◎',
  priority: '★',
};

export default function AddOns() {
  const [on, setOn] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState('');

  async function toggle(id: string) {
    setBusy(id);
    try {
      if (on[id]) await api.del(`/billing/add-ons/${id}`);
      else await api.post('/billing/add-ons', { add_on_id: id, quantity: 1 });
    } catch {
      /* the sample data layer accepts everything; a real API error would be shown here */
    }
    setOn((p) => ({ ...p, [id]: !p[id] }));
    setBusy('');
  }

  return (
    <div className="db-page">
      <PageHead
        title="Add-ons"
        sub="autchat is free. Add only the extras you need, and remove them any time."
      />
      <div className="ad-grid">
        {CARDS.map((c) => (
          <article key={c.id} className="ad-card">
            <div className={`ad-art ${c.tone}`} aria-hidden="true">
              <span>{MARK[c.id] ?? '+'}</span>
            </div>
            <div className="ad-body">
              <h3>{c.name}</h3>
              <p>{c.blurb}</p>
              <footer>
                <strong>{c.price}</strong>
                <button
                  type="button"
                  className={`btn btn-sm ${on[c.id] ? 'btn-secondary' : 'btn-primary'}`}
                  disabled={busy === c.id}
                  onClick={() => toggle(c.id)}
                >
                  {on[c.id] ? 'Remove' : 'Activate'}
                </button>
              </footer>
            </div>
          </article>
        ))}
      </div>
      <p className="ad-note">Prices are placeholders until pricing is final.</p>
    </div>
  );
}
