'use client';

import { useEffect, useRef, useState } from 'react';
import { Seg, Toggle, time } from './ui';

type Tone = 'friendly' | 'formal' | 'concise' | 'playful' | 'empathetic';
type Delay = 'instant' | 'fixed' | 'human_like';
type Agent = {
  id: string;
  name: string;
  role: string;
  tone: Tone;
  delay: Delay;
  knowledge: Record<string, boolean>;
  tools: Record<string, boolean>;
  hours: boolean;
};

const AGENTS: Agent[] = [
  {
    id: 'support',
    name: 'Customer Support',
    role: 'Answers product and account questions',
    tone: 'friendly',
    delay: 'human_like',
    knowledge: { 'Help center': true, 'Product FAQ': true, 'Billing docs': false },
    tools: { 'Create ticket': true, 'Look up order': true, 'Send email': false },
    hours: false,
  },
  {
    id: 'payments',
    name: 'Payment Support',
    role: 'Handles billing, refunds and failed payments',
    tone: 'empathetic',
    delay: 'fixed',
    knowledge: { 'Help center': false, 'Product FAQ': false, 'Billing docs': true },
    tools: { 'Create ticket': true, 'Look up order': false, 'Send email': true },
    hours: true,
  },
  {
    id: 'sales',
    name: 'Sales',
    role: 'Qualifies visitors and answers pricing questions',
    tone: 'playful',
    delay: 'instant',
    knowledge: { 'Help center': false, 'Product FAQ': true, 'Billing docs': false },
    tools: { 'Create ticket': false, 'Look up order': false, 'Send email': true },
    hours: false,
  },
];

const TONES: { id: Tone; label: string }[] = [
  { id: 'friendly', label: 'Friendly' },
  { id: 'formal', label: 'Formal' },
  { id: 'concise', label: 'Concise' },
  { id: 'playful', label: 'Playful' },
  { id: 'empathetic', label: 'Empathetic' },
];
const DELAYS: { id: Delay; label: string }[] = [
  { id: 'instant', label: 'Instant' },
  { id: 'fixed', label: 'Fixed' },
  { id: 'human_like', label: 'Human-like' },
];

function compose(a: Agent, input: string): string {
  const t = input.toLowerCase();
  let core: string;
  if (/order|refund|payment|charge|invoice/.test(t)) {
    if (a.tools['Look up order'])
      core = 'I found your order #8812. It was paid on 24 November and the refund is on its way.';
    else if (a.tools['Create ticket'])
      core =
        'I can’t look up orders myself, so I have opened a ticket and a teammate will follow up.';
    else core = 'I can’t access orders here, so I am handing you to a teammate.';
  } else if (/price|pricing|plan|cost/.test(t)) {
    core = a.knowledge['Product FAQ']
      ? 'Our plans scale with your team size. I can walk you through the options.'
      : 'I don’t have pricing details, so I am passing you to the sales team.';
  } else {
    core =
      a.knowledge['Help center'] || a.knowledge['Product FAQ']
        ? 'Happy to help with that. Here is what I found in our help content.'
        : 'I don’t have enough information on that, so I am handing you to a teammate.';
  }
  switch (a.tone) {
    case 'formal':
      return `Certainly. ${core}`;
    case 'concise':
      return core.split('. ')[0] + '.';
    case 'playful':
      return `Ooh, good one! ${core}`;
    case 'empathetic':
      return `I’m sorry for the trouble. ${core}`;
    default:
      return `Happy to help! ${core}`;
  }
}

function delayMs(d: Delay, reply: string) {
  if (d === 'instant') return 150;
  if (d === 'fixed') return 1500;
  return Math.min(3500, 700 + reply.length * 18);
}

type Line = { id: number; from: 'you' | 'agent'; text: string; meta?: string };

export default function AgentsView() {
  const [agents, setAgents] = useState<Agent[]>(AGENTS);
  const [sel, setSel] = useState('support');
  const [chat, setChat] = useState<Record<string, Line[]>>({});
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const idRef = useRef(1);
  const boxRef = useRef<HTMLDivElement>(null);
  const a = agents.find((x) => x.id === sel)!;
  const lines = chat[sel] ?? [];
  const patch = (fn: (x: Agent) => Agent) =>
    setAgents((all) => all.map((x) => (x.id === sel ? fn(x) : x)));

  useEffect(() => {
    const el = boxRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines.length, typing]);

  function send() {
    const t = input.trim();
    if (!t || typing) return;
    const reply = compose(a, t);
    const ms = delayMs(a.delay, reply);
    const add = (l: Omit<Line, 'id'>) =>
      setChat((c) => ({ ...c, [sel]: [...(c[sel] ?? []), { ...l, id: idRef.current++ }] }));
    add({ from: 'you', text: t });
    setInput('');
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      add({
        from: 'agent',
        text: reply,
        meta: `${time()} · replied in ${(ms / 1000).toFixed(1)}s`,
      });
    }, ms);
  }

  return (
    <div className="sc-agents">
      <aside className="sc-alist" aria-label="Agents">
        {agents.map((x) => (
          <button
            key={x.id}
            type="button"
            className={x.id === sel ? 'on' : ''}
            onClick={() => {
              setSel(x.id);
              setInput('');
            }}
          >
            <strong>{x.name}</strong>
            <small>{x.role}</small>
          </button>
        ))}
        <p className="sc-hint">
          Each agent has its own tone, speed, knowledge and permissions. Change them and test on the
          right.
        </p>
      </aside>

      <section className="sc-aconf" aria-label="Agent settings">
        <h4>Tone</h4>
        <Seg
          label="Tone"
          value={a.tone}
          options={TONES}
          onChange={(v) => patch((x) => ({ ...x, tone: v }))}
        />
        <h4>Response time</h4>
        <Seg
          label="Response time"
          value={a.delay}
          options={DELAYS}
          onChange={(v) => patch((x) => ({ ...x, delay: v }))}
        />
        <h4>Knowledge it can use</h4>
        {Object.keys(a.knowledge).map((k) => (
          <label key={k} className="sc-tgl">
            <span>{k}</span>
            <Toggle
              label={k}
              on={a.knowledge[k]}
              onChange={(v) => patch((x) => ({ ...x, knowledge: { ...x.knowledge, [k]: v } }))}
            />
          </label>
        ))}
        <h4>Tools it can use</h4>
        {Object.keys(a.tools).map((k) => (
          <label key={k} className="sc-tgl">
            <span>{k}</span>
            <Toggle
              label={k}
              on={a.tools[k]}
              onChange={(v) => patch((x) => ({ ...x, tools: { ...x.tools, [k]: v } }))}
            />
          </label>
        ))}
        <label className="sc-tgl">
          <span>Only reply during working hours</span>
          <Toggle
            label="Working hours"
            on={a.hours}
            onChange={(v) => patch((x) => ({ ...x, hours: v }))}
          />
        </label>
      </section>

      <section className="sc-aplay" aria-label="Playground">
        <header>
          <strong>Playground</strong>
          <small>Test {a.name}. Nothing here creates real tickets.</small>
        </header>
        <div className="sc-pmsgs" ref={boxRef}>
          {!lines.length && (
            <p className="sc-hint">Try: “Where is my refund?” or “What does it cost?”</p>
          )}
          {lines.map((l) => (
            <div key={l.id} className={`sc-pl ${l.from}`}>
              <p>{l.text}</p>
              {l.meta && <small>{l.meta}</small>}
            </div>
          ))}
          {typing && (
            <div className="sc-pl agent">
              <p className="sc-dots">
                <i />
                <i />
                <i />
              </p>
            </div>
          )}
        </div>
        <form
          className="sc-pin"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask this agent something…"
            aria-label="Test message"
          />
          <button type="submit" className="sc-btn primary" disabled={!input.trim() || typing}>
            Send
          </button>
        </form>
      </section>
    </div>
  );
}
