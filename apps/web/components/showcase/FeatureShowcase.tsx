'use client';

import { useEffect, useRef, useState, type ComponentType, type KeyboardEvent } from 'react';
import { Glyph } from './ui';
import TextAnimate from '../TextAnimate';
import InboxView from './InboxView';
import AgentsView from './AgentsView';
import TicketsView from './TicketsView';
import ContactsView from './ContactsView';
import ChannelsView from './ChannelsView';
import KnowledgeView from './KnowledgeView';
import AnalyticsView from './AnalyticsView';
import WidgetView from './WidgetView';
import './showcase.css';

// Only features the platform actually offers.
const TABS: { id: string; label: string; icon: string; View: ComponentType }[] = [
  {
    id: 'inbox',
    label: 'Inbox',
    icon: 'M4 13l2-8h12l2 8v6H4z M4 13h5l1 2h4l1-2h5',
    View: InboxView,
  },
  {
    id: 'agents',
    label: 'AI Agents',
    icon: 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z',
    View: AgentsView,
  },
  {
    id: 'tickets',
    label: 'Tickets',
    icon: 'M4 8a2 2 0 0 0 0 4v4h16v-4a2 2 0 0 1 0-4V4H4z M14 4v16',
    View: TicketsView,
  },
  {
    id: 'contacts',
    label: 'Contacts',
    icon: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M3 20c0-3 3-5 6-5s6 2 6 5 M17 11a2.5 2.5 0 1 0 0-5 M21 19c0-2-1.5-3.6-3.5-4.2',
    View: ContactsView,
  },
  {
    id: 'channels',
    label: 'Channels',
    icon: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z',
    View: ChannelsView,
  },
  {
    id: 'knowledge',
    label: 'Knowledge Base',
    icon: 'M5 4h9a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4z M5 16a4 4 0 0 1 4-4h9',
    View: KnowledgeView,
  },
  { id: 'analytics', label: 'Analytics', icon: 'M3 12h4l3-8 4 16 3-8h4', View: AnalyticsView },
  { id: 'widget', label: 'Chat Widget', icon: 'M4 5h16v11H9l-5 4z', View: WidgetView },
];

export default function FeatureShowcase() {
  // On phones this section is hidden: the demo needs room to be useful and the page is faster without it.
  const [hide, setHide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 860px)');
    const sync = () => setHide(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  const [tab, setTab] = useState('inbox');
  // Views mount the first time they are opened, so the page does not build all eight at once.
  const [seen, setSeen] = useState<Set<string>>(() => new Set(['inbox']));
  const open = (id: string) => {
    setTab(id);
    setSeen((cur) => (cur.has(id) ? cur : new Set(cur).add(id)));
  };
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const idx = TABS.findIndex((t) => t.id === tab);

  function onKey(e: KeyboardEvent) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const n = (idx + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length;
    open(TABS[n].id);
    refs.current[n]?.focus({ preventScroll: true });
  }

  if (hide) return null;

  return (
    <section className="sc" id="features" aria-labelledby="sc-title">
      <div className="sc-head">
        <TextAnimate as="h2" id="sc-title" animation="slideUp" by="word">
          Everything you need to run support, in one place
        </TextAnimate>
      </div>
      <div className="sc-tabs" role="tablist" aria-label="Product features" onKeyDown={onKey}>
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`sc-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`sc-panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => open(t.id)}
          >
            <Glyph d={t.icon} size={18} />
            {t.label}
          </button>
        ))}
      </div>
      <div className="sc-frame">
        {TABS.map((t) => (
          <div
            key={t.id}
            className="sc-pane"
            id={`sc-panel-${t.id}`}
            role="tabpanel"
            aria-labelledby={`sc-tab-${t.id}`}
            hidden={tab !== t.id}
          >
            {seen.has(t.id) && <t.View />}
          </div>
        ))}
      </div>
    </section>
  );
}
