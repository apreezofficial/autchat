import Link from 'next/link';
import type { ReactNode } from 'react';
import CodeTabs from './CodeTabs';
import { slug } from '@/lib/slug';
import { ContactForm, ServiceStatus } from './LivePages';
import { HELP } from '../widget/data';
import type { Block } from '@/lib/pages/docs';
import './mk.css';

// Inline `code` and [text](/link) inside a sentence.
function rich(text: string): ReactNode[] {
  return text.split('`').flatMap((part, i): ReactNode[] => {
    if (i % 2) return [<code key={`c${i}`}>{part}</code>];
    const out: ReactNode[] = [];
    const re = /\[([^\]]+)\]\(([^)]+)\)/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(part))) {
      if (m.index > last) out.push(part.slice(last, m.index));
      out.push(
        <Link key={`l${i}-${m.index}`} href={m[2]}>
          {m[1]}
        </Link>
      );
      last = m.index + m[0].length;
    }
    out.push(part.slice(last));
    return out;
  });
}

export default function DocBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'h2':
            return (
              <h2 key={i} id={slug(b.text)}>
                {b.text}
              </h2>
            );
          case 'h3':
            return (
              <h3 key={i} id={slug(b.text)}>
                {b.text}
              </h3>
            );
          case 'p':
            return <p key={i}>{rich(b.text)}</p>;
          case 'ul':
            return (
              <ul key={i}>
                {b.items.map((x) => (
                  <li key={x}>{rich(x)}</li>
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol key={i}>
                {b.items.map((x) => (
                  <li key={x}>{rich(x)}</li>
                ))}
              </ol>
            );
          case 'code':
            return <CodeTabs key={i} tabs={b.tabs} caption={b.caption} />;
          case 'callout':
            return (
              <p key={i} className={`mk-callout${b.warn ? ' warn' : ''}`}>
                {rich(b.text)}
              </p>
            );
          case 'table':
            return (
              <div key={i} style={{ overflowX: 'auto' }}>
                <table className="mk-table">
                  <thead>
                    <tr>
                      {b.head.map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, n) => (
                      <tr key={n}>
                        {r.map((c, k) => (
                          <td key={k}>
                            {b.head[0] === 'Method' && k === 0 ? (
                              <span className={`m ${c}`}>{c}</span>
                            ) : k === 1 && b.head[1] === 'Path' ? (
                              <code>{c}</code>
                            ) : (
                              rich(c)
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'cards':
            return (
              <div key={i} className="mk-grid" style={{ margin: '8px 0 24px' }}>
                {b.items.map((c) =>
                  c.href ? (
                    <Link key={c.title} href={c.href} className="mk-card">
                      <h3>{c.title}</h3>
                      <p>{c.body}</p>
                      <span className="go">Open →</span>
                    </Link>
                  ) : (
                    <div key={c.title} className="mk-card">
                      <h3>{c.title}</h3>
                      <p>{c.body}</p>
                    </div>
                  )
                )}
              </div>
            );
          case 'component':
            if (b.name === 'contact') return <ContactForm key={i} />;
            if (b.name === 'status') return <ServiceStatus key={i} />;
            return (
              <div key={i}>
                {HELP.map((c) => (
                  <section key={c.id} style={{ marginBottom: 28 }}>
                    <h2>{c.title}</h2>
                    {b.name === 'help' ? (
                      <div className="mk-faq" style={{ margin: 0, maxWidth: 'none' }}>
                        {c.articles.map((a) => (
                          <details key={a.id}>
                            <summary>{a.title}</summary>
                            <p>{a.body}</p>
                          </details>
                        ))}
                      </div>
                    ) : (
                      c.articles.map((a) => (
                        <div key={a.id}>
                          <h3>{a.title}</h3>
                          <p>{a.body}</p>
                        </div>
                      ))
                    )}
                  </section>
                ))}
              </div>
            );
        }
      })}
    </>
  );
}
