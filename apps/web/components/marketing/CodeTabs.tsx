'use client';

import { useState } from 'react';
import './mk.css';

export default function CodeTabs({
  tabs,
  caption,
}: {
  tabs: { label: string; code: string }[];
  caption?: string;
}) {
  const [i, setI] = useState(0);
  return (
    <div className="mk-block">
      {tabs.length > 1 && (
        <div className="tabs" role="tablist">
          {tabs.map((t, n) => (
            <button
              key={t.label}
              type="button"
              role="tab"
              aria-selected={i === n}
              onClick={() => setI(n)}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}
      <pre className="mk-code" tabIndex={0}>
        {tabs[i].code}
      </pre>
      {caption && <div className="cap">{caption}</div>}
    </div>
  );
}
