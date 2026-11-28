'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { PageHead } from '@/components/dashboard/ui';

type Item = { name: string; cat: string; status?: 'soon' };
const ITEMS: Item[] = [
  { name: 'WhatsApp', cat: 'Messaging' },
  { name: 'Telegram', cat: 'Messaging' },
  { name: 'Messenger', cat: 'Messaging' },
  { name: 'Instagram', cat: 'Messaging' },
  { name: 'SMS', cat: 'Messaging' },
  { name: 'Email (IMAP + SMTP)', cat: 'Messaging' },
  { name: 'Gmail', cat: 'Messaging', status: 'soon' },
  { name: 'Shopify', cat: 'E-commerce' },
  { name: 'WooCommerce', cat: 'E-commerce' },
  { name: 'Magento', cat: 'E-commerce', status: 'soon' },
  { name: 'BigCommerce', cat: 'E-commerce', status: 'soon' },
  { name: 'WordPress', cat: 'Website' },
  { name: 'Webflow', cat: 'Website' },
  { name: 'Drupal', cat: 'Website', status: 'soon' },
  { name: 'Joomla', cat: 'Website', status: 'soon' },
  { name: 'MCP server', cat: 'Custom tool' },
  { name: 'OpenAPI server', cat: 'Custom tool' },
  { name: 'Webhooks', cat: 'Automation' },
  { name: 'Zapier', cat: 'Automation' },
  { name: 'Make', cat: 'Automation', status: 'soon' },
];
const CATS = ['All', 'Messaging', 'E-commerce', 'Website', 'Custom tool', 'Automation'];
const TONE: Record<string, string> = {
  Messaging: 'blue',
  'E-commerce': 'lime',
  Website: 'orange',
  'Custom tool': 'stone',
  Automation: 'blue',
};

export default function Integrations() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [sort, setSort] = useState('az');
  const routes: Record<string, string> = {
    WhatsApp: '/dashboard/channels',
    Telegram: '/dashboard/channels',
    Messenger: '/dashboard/channels',
    Instagram: '/dashboard/channels',
    SMS: '/dashboard/channels',
    'Email (IMAP + SMTP)': '/dashboard/channels',
    WordPress: '/dashboard/widget',
    Webflow: '/dashboard/widget',
    Webhooks: '/dashboard/webhooks',
  };
  const rows = useMemo(() => {
    const r = ITEMS.filter(
      (i) => (cat === 'All' || i.cat === cat) && i.name.toLowerCase().includes(q.toLowerCase())
    );
    return sort === 'az'
      ? [...r].sort((a, b) => a.name.localeCompare(b.name))
      : [...r].sort((a, b) => b.name.localeCompare(a.name));
  }, [q, cat, sort]);

  return (
    <div className="db-page">
      <PageHead title="Integrations" sub="Connect channels, stores and your own systems." />
      <div className="in-bar">
        <input
          type="search"
          placeholder="Search integrations"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="az">A to Z</option>
          <option value="za">Z to A</option>
        </select>
      </div>
      <div className="seg" role="tablist" style={{ marginBottom: 18, flexWrap: 'wrap' }}>
        {CATS.map((c) => (
          <button key={c} type="button" className={c === cat ? 'on' : ''} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>
      <div className="in-grid">
        {rows.map((i) => (
          <article key={i.name} className={`in-card${i.status ? ' soon' : ''}`}>
            {i.status && <em>Coming soon</em>}
            <span className={`in-mark ${TONE[i.cat]}`}>{i.name[0]}</span>
            <strong>{i.name}</strong>
            <small>{i.cat}</small>
            {routes[i.name] ? (
              <Link className="btn btn-secondary btn-sm" href={routes[i.name]}>
                Set up
              </Link>
            ) : (
              !i.status && <em>Coming soon</em>
            )}
          </article>
        ))}
        {rows.length === 0 && <p className="db-empty">Nothing matches that search.</p>}
      </div>
    </div>
  );
}
