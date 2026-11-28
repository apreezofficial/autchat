'use client';

import { useState } from 'react';
import { Seg, CHANNELS, ChannelIcon } from './ui';

type Range = '7d' | '30d';
const DATA: Record<
  Range,
  { kpis: { label: string; value: string; note: string }[]; byChannel: number[]; gaps: string[] }
> = {
  '7d': {
    kpis: [
      { label: 'First response time', value: '8s', note: 'AI and human combined' },
      { label: 'AI resolution rate', value: '71%', note: 'Resolved without handoff' },
      { label: 'Handoff rate', value: '19%', note: 'Passed to a teammate' },
      { label: 'CSAT', value: '4.6 / 5', note: '312 responses' },
    ],
    byChannel: [420, 360, 210, 95, 60, 70, 150],
    gaps: [
      'Do you support Apple Pay?',
      'Can I move my account to another email?',
      'Is there a student discount?',
    ],
  },
  '30d': {
    kpis: [
      { label: 'First response time', value: '11s', note: 'AI and human combined' },
      { label: 'AI resolution rate', value: '66%', note: 'Resolved without handoff' },
      { label: 'Handoff rate', value: '22%', note: 'Passed to a teammate' },
      { label: 'CSAT', value: '4.5 / 5', note: '1,204 responses' },
    ],
    byChannel: [1650, 1380, 820, 410, 240, 300, 610],
    gaps: [
      'Can I export conversations?',
      'Do you support Apple Pay?',
      'Where do I find my invoice number?',
    ],
  },
};

export default function AnalyticsView() {
  const [range, setRange] = useState<Range>('7d');
  const d = DATA[range];
  const max = Math.max(...d.byChannel);
  return (
    <div className="sc-analytics">
      <header>
        <h4>Overview</h4>
        <Seg
          label="Date range"
          value={range}
          options={[
            { id: '7d', label: 'Last 7 days' },
            { id: '30d', label: 'Last 30 days' },
          ]}
          onChange={setRange}
        />
      </header>
      <div className="sc-kpis">
        {d.kpis.map((k) => (
          <div key={k.label}>
            <small>{k.label}</small>
            <strong>{k.value}</strong>
            <em>{k.note}</em>
          </div>
        ))}
      </div>
      <div className="sc-an2">
        <section>
          <h5>Conversations by channel</h5>
          <ul className="sc-bars">
            {CHANNELS.map((c, i) => (
              <li key={c.id}>
                <span>
                  <ChannelIcon id={c.id} size={14} />
                  {c.label}
                </span>
                <i style={{ width: `${(d.byChannel[i] / max) * 100}%`, background: c.color }} />
                <b>{d.byChannel[i]}</b>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h5>Knowledge gaps</h5>
          <p className="sc-hint">
            Questions the AI could not answer. Add a source to close the gap.
          </p>
          <ul className="sc-gaps">
            {d.gaps.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </section>
      </div>
      <p className="sc-hint">Sample data for illustration.</p>
    </div>
  );
}
