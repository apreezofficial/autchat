'use client';

import { useState } from 'react';
import { Seg, Toggle } from './ui';

const COLORS = ['#1d71ea', '#d94821', '#bcc658', '#cbc7c5', '#141415'];

export default function WidgetView() {
  const [color, setColor] = useState(COLORS[0]);
  const [greeting, setGreeting] = useState('Hi there! How can we help?');
  const [pos, setPos] = useState<'right' | 'left'>('right');
  const [prechat, setPrechat] = useState(true);
  const [offline, setOffline] = useState(true);
  const [handoff, setHandoff] = useState(true);
  const [csat, setCsat] = useState(false);
  const [open, setOpen] = useState(true);

  return (
    <div className="sc-widget">
      <section className="sc-wconf" aria-label="Widget settings">
        <h4>Brand color</h4>
        <div className="sc-sw" role="group" aria-label="Brand color">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Color ${c}`}
              aria-pressed={color === c}
              style={{ background: c }}
              onClick={() => setColor(c)}
            />
          ))}
        </div>
        <h4>Greeting</h4>
        <input
          value={greeting}
          onChange={(e) => setGreeting(e.target.value)}
          aria-label="Greeting"
          maxLength={60}
        />
        <h4>Position</h4>
        <Seg
          label="Position"
          value={pos}
          options={[
            { id: 'right', label: 'Right' },
            { id: 'left', label: 'Left' },
          ]}
          onChange={setPos}
        />
        <h4>Features</h4>
        <label className="sc-tgl">
          <span>Pre-chat form</span>
          <Toggle label="Pre-chat form" on={prechat} onChange={setPrechat} />
        </label>
        <label className="sc-tgl">
          <span>Offline mode (mobile)</span>
          <Toggle label="Offline mode" on={offline} onChange={setOffline} />
        </label>
        <label className="sc-tgl">
          <span>Talk to a human</span>
          <Toggle label="Human handoff" on={handoff} onChange={setHandoff} />
        </label>
        <label className="sc-tgl">
          <span>Satisfaction survey</span>
          <Toggle label="CSAT" on={csat} onChange={setCsat} />
        </label>
      </section>

      <section className="sc-wprev" aria-label="Live preview">
        <div className="sc-site">
          <i />
          <i />
          <i />
          <span>yourwebsite.com</span>
        </div>
        <div className={`sc-stage ${pos}`}>
          {open && (
            <div className="sc-wpanel">
              <header style={{ background: color }}>
                <strong>Support</strong>
                <small>We typically reply in a few minutes</small>
              </header>
              <div className="sc-wbody">
                <p className="b a">{greeting || 'Hi there!'}</p>
                {prechat && (
                  <div className="sc-pre">
                    <input placeholder="Your name" aria-label="Name" />
                    <input placeholder="Email" aria-label="Email" />
                  </div>
                )}
                {offline && (
                  <p className="sc-off">
                    Offline mode: messages are saved and sent when you are back online.
                  </p>
                )}
                {handoff && (
                  <button type="button" className="sc-link" style={{ color }}>
                    Talk to a human
                  </button>
                )}
                {csat && (
                  <p className="sc-stars" aria-label="Satisfaction survey">
                    How did we do? <span>★★★★★</span>
                  </p>
                )}
              </div>
              <footer>
                <span>Write a message…</span>
                <i style={{ background: color }} />
              </footer>
            </div>
          )}
          <button
            type="button"
            className="sc-launch"
            style={{ background: color }}
            aria-label={open ? 'Close preview' : 'Open preview'}
            onClick={() => setOpen(!open)}
          >
            {open ? '×' : '💬'}
          </button>
        </div>
      </section>
    </div>
  );
}
