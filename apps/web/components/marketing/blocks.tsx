import Link from 'next/link';
import type { ReactNode } from 'react';
import TextAnimate from '../TextAnimate';
import { PrimaryButton, SecondaryButton } from '../Buttons';
import { Glyph } from '../showcase/ui';
import { ICONS } from '../widget/data';
import { PRICES_ARE_PLACEHOLDERS } from '@/lib/pricing';
import './mk.css';

export type IconName = keyof typeof ICONS;
export type VisualSpec =
  | {
      kind: 'chat';
      title: string;
      messages: { from: 'you' | 'ai' | 'human' | 'sys'; text: string; tag?: string }[];
    }
  | {
      kind: 'list';
      title: string;
      rows: { title: string; meta?: string; chip?: string; tone?: 'good' | 'warn' | 'bad' }[];
    }
  | { kind: 'settings'; title: string; rows: { label: string; value?: string; on?: boolean }[] }
  | {
      kind: 'stats';
      title: string;
      kpis: { l: string; v: string }[];
      bars?: { l: string; pct: number }[];
    }
  | { kind: 'code'; title: string; code: string }
  | { kind: 'flow'; title: string; nodes: string[]; note?: string };

export function Hero({
  eyebrow,
  title,
  sub,
  children,
  actions = true,
}: {
  eyebrow?: string;
  title: string;
  sub: string;
  children?: ReactNode;
  actions?: boolean;
}) {
  return (
    <section className="mk-hero">
      <div className="mk-wrap">
        {eyebrow && (
          <span className="mk-eyebrow">
            <i />
            {eyebrow}
          </span>
        )}
        <TextAnimate as="h1" animation="slideUp" by="word">
          {title}
        </TextAnimate>
        <p className="sub">{sub}</p>
        {actions && (
          <div className="mk-actions">
            <PrimaryButton href="/register">Get started free</PrimaryButton>
            <SecondaryButton href="/company/contact">Talk to us</SecondaryButton>
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

export function Availability({
  kind,
  label,
  detail,
}: {
  kind: 'free' | 'premium' | 'addon';
  label: string;
  detail: string;
}) {
  return (
    <p className={`mk-avail ${kind}`}>
      <b>{label}</b>
      <span>
        {detail}
        {PRICES_ARE_PLACEHOLDERS && kind !== 'free' ? ' ' : ''}
        <Link href="/pricing">See pricing</Link>
      </span>
    </p>
  );
}

export function Visual({ spec }: { spec: VisualSpec }) {
  return (
    <div className="mk-stage" role="img" aria-label={`Example: ${spec.title}`}>
      <div className="mk-win">
        <header>
          <i />
          <i />
          <i />
          <span>{spec.title}</span>
        </header>
        {spec.kind === 'chat' && (
          <div className="body">
            {spec.messages.map((m, i) => (
              <div key={i} className={`mk-msg ${m.from}`}>
                {m.tag && <em>{m.tag}</em>}
                {m.text}
              </div>
            ))}
          </div>
        )}
        {spec.kind === 'list' && (
          <div className="body">
            {spec.rows.map((r, i) => (
              <div className="mk-row" key={i}>
                <span>
                  <strong>{r.title}</strong>
                  {r.meta && <small>{r.meta}</small>}
                </span>
                {r.chip && <span className={`mk-chip ${r.tone ?? ''}`}>{r.chip}</span>}
              </div>
            ))}
          </div>
        )}
        {spec.kind === 'settings' && (
          <div className="body">
            {spec.rows.map((r, i) => (
              <div className="mk-setting" key={i}>
                <b>{r.label}</b>
                {r.on !== undefined ? (
                  <i className={`mk-toggle${r.on ? ' on' : ''}`} />
                ) : (
                  <span>{r.value}</span>
                )}
              </div>
            ))}
          </div>
        )}
        {spec.kind === 'stats' && (
          <div className="body">
            <div className="mk-kpis">
              {spec.kpis.map((k) => (
                <div key={k.l}>
                  <small>{k.l}</small>
                  <strong>{k.v}</strong>
                </div>
              ))}
            </div>
            {spec.bars && (
              <div className="mk-bars">
                {spec.bars.map((b) => (
                  <div key={b.l}>
                    {b.l}
                    <i style={{ width: `${b.pct}%` }} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {spec.kind === 'code' && <pre className="mk-code">{spec.code}</pre>}
        {spec.kind === 'flow' && (
          <div className="mk-flow">
            <ul>
              {spec.nodes.map((n, i) => (
                <li key={n} data-n={i + 1}>
                  {n}
                </li>
              ))}
            </ul>
            {spec.note && <p className="note">{spec.note}</p>}
          </div>
        )}
      </div>
      <span className="mk-example">Example</span>
    </div>
  );
}

export function Section({
  tint,
  children,
  id,
}: {
  tint?: boolean;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className={`mk-sec${tint ? ' tint' : ''}`}>
      <div className="mk-wrap">{children}</div>
    </section>
  );
}

export function Heading({
  title,
  lead,
  center,
}: {
  title: string;
  lead?: string;
  center?: boolean;
}) {
  return (
    <div className={center ? 'mk-center' : undefined}>
      <TextAnimate as="h2" className="mk-h2" animation="slideUp" by="word">
        {title}
      </TextAnimate>
      {lead && <p className="mk-lead">{lead}</p>}
    </div>
  );
}

export function Features({ items }: { items: [IconName, string, string][] }) {
  return (
    <div className="mk-grid">
      {items.map(([icon, title, body]) => (
        <article className="mk-card" key={title}>
          <span className="ic">
            <Glyph d={ICONS[icon]} size={22} />
          </span>
          <h3>{title}</h3>
          <p>{body}</p>
        </article>
      ))}
    </div>
  );
}

export function Steps({ items }: { items: [string, string][] }) {
  return (
    <ol className="mk-steps">
      {items.map(([t, b]) => (
        <li key={t}>
          <h3>{t}</h3>
          <p>{b}</p>
        </li>
      ))}
    </ol>
  );
}

export function Faq({ items }: { items: [string, string][] }) {
  return (
    <div className="mk-faq">
      {items.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}

export function CtaBand({
  title = 'Start free today',
  body = 'Set up in a couple of minutes. No card needed.',
}: {
  title?: string;
  body?: string;
}) {
  return (
    <section className="mk-sec">
      <div className="mk-wrap">
        <div className="mk-cta">
          <h2>{title}</h2>
          <p>{body}</p>
          <div className="mk-actions">
            <PrimaryButton href="/register">Get started free</PrimaryButton>
            <SecondaryButton href="/pricing">See pricing</SecondaryButton>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Convo({
  title,
  messages,
}: {
  title: string;
  messages: { from: 'you' | 'ai' | 'human' | 'sys'; text: string; tag?: string }[];
}) {
  return (
    <div className="mk-stage">
      <div className="mk-win">
        <header>
          <i />
          <i />
          <i />
          <span>{title}</span>
        </header>
        <div className="body">
          {messages.map((m, i) => (
            <div key={i} className={`mk-msg ${m.from}`}>
              {m.tag && <em>{m.tag}</em>}
              {m.text}
            </div>
          ))}
        </div>
      </div>
      <span className="mk-example">Example conversation</span>
    </div>
  );
}

export function Related({ items }: { items: { href: string; title: string; desc: string }[] }) {
  if (!items.length) return null;
  return (
    <div className="mk-grid">
      {items.map((i) => (
        <Link key={i.href} href={i.href} className="mk-card">
          <h3>{i.title}</h3>
          <p>{i.desc}</p>
          <span className="go">Learn more →</span>
        </Link>
      ))}
    </div>
  );
}
