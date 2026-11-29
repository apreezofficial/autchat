'use client';

import { useEffect, useState } from 'react';
import { PageHead } from '@/components/dashboard/ui';
import { api, ApiError } from '@/lib/api';
type AddOn = {
  id: string;
  name: string;
  unit: string;
  currency: string;
  price: number;
  active: boolean;
  blurb: string;
};

const MARK: Record<string, string> = {
  live: '24/7',
  offline: '↯',
  sso: '⚿',
  audit: '☰',
  analytics: '▥',
  brand: '◎',
  priority: '★',
};

export default function AddOns() {
  const [items, setItems] = useState<AddOn[] | null>(null);
  const [hours, setHours] = useState('1');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  async function load() {
    setError('');
    try {
      setItems((await api.get<{ data: AddOn[] }>('/billing/add-ons')).data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load add-ons.');
    }
  }
  useEffect(() => {
    void load();
  }, []);
  async function toggle(item: AddOn) {
    setBusy(item.id);
    setError('');
    try {
      if (item.active && item.id !== 'live') await api.del(`/billing/add-ons/${item.id}`);
      else {
        const { checkout_url } = await api.post<{ checkout_url: string }>('/billing/add-ons', {
          add_on_id: item.id,
          quantity: item.id === 'live' ? Number(hours) : 1,
        });
        window.location.assign(checkout_url);
        return;
      }
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update the add-on.');
    } finally {
      setBusy('');
    }
  }

  return (
    <div className="db-page">
      <PageHead
        title="Add-ons"
        sub="autchat is free. Add only the extras you need, and remove them any time."
      />
      {error && (
        <p role="alert">
          {error}{' '}
          <button type="button" onClick={load}>
            Retry
          </button>
        </p>
      )}
      {!items && !error && <span className="db-skel" />}
      {items?.length === 0 && <p className="db-empty">No add-ons are available.</p>}
      <div className="ad-grid">
        {(items ?? []).map((c) => (
          <article id={c.id} key={c.id} className="ad-card">
            <div className={`ad-art blue`} aria-hidden="true">
              <span>{MARK[c.id] ?? '+'}</span>
            </div>
            <div className="ad-body">
              <h3>{c.name}</h3>
              <p>{c.blurb}</p>
              {c.id === 'live' && (
                <label>
                  Hours{' '}
                  <input
                    type="number"
                    min={1}
                    max={2000}
                    step={1}
                    value={hours}
                    onChange={(event) => setHours(event.target.value)}
                  />
                </label>
              )}
              <footer>
                <strong>
                  {new Intl.NumberFormat('en', { style: 'currency', currency: c.currency }).format(
                    c.price
                  )}{' '}
                  / {c.unit}
                </strong>
                <button
                  type="button"
                  className={`btn btn-sm ${c.active ? 'btn-secondary' : 'btn-primary'}`}
                  disabled={
                    !!busy ||
                    (c.id === 'live' &&
                      (!Number.isInteger(Number(hours)) ||
                        Number(hours) < 1 ||
                        Number(hours) > 2000))
                  }
                  onClick={() => toggle(c)}
                >
                  {c.id === 'live' ? 'Continue to checkout' : c.active ? 'Remove' : 'Activate'}
                </button>
              </footer>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
