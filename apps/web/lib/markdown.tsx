import type { ReactNode } from 'react';

// A small, safe markdown renderer for chat messages. It builds React elements, never raw HTML.
// Supports: **bold**, *italic*, `code`, [links](https://...), bullet and numbered lists, headings, code blocks.

const SAFE_URL = /^(https?:\/\/|mailto:|\/(?!\/))/i;

/** AI replies sometimes put "1. a 2. b 3. c" on one line. Put each step on its own line. */
export function splitInlineSteps(text: string): string {
  if (/\n\s*\d{1,2}[.)]\s/.test(text)) return text;
  const hits = text.match(/(?:^|[\s:;])\d{1,2}[.)]\s+\S/g);
  if (!hits || hits.length < 2) return text;
  return text.replace(/([^\n])\s+(\d{1,2}[.)])\s+(?=\S)/g, '$1\n$2 ');
}

const TOKEN =
  /(\*\*[^*\n]+\*\*|__[^_\n]+__|`[^`\n]+`|\*[^*\s][^*\n]*\*|\[[^\]\n]+\]\([^)\s]+\)|https?:\/\/[^\s<>()]+)/g;

function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let n = 0;
  for (const m of text.matchAll(TOKEN)) {
    const i = m.index ?? 0;
    if (i > last) out.push(text.slice(last, i));
    const t = m[0];
    const k = `${key}-${n++}`;
    if (t.startsWith('**') || t.startsWith('__'))
      out.push(<strong key={k}>{t.slice(2, -2)}</strong>);
    else if (t.startsWith('`')) out.push(<code key={k}>{t.slice(1, -1)}</code>);
    else if (t.startsWith('*')) out.push(<em key={k}>{t.slice(1, -1)}</em>);
    else if (t.startsWith('[')) {
      const mm = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(t);
      if (mm && SAFE_URL.test(mm[2]))
        out.push(
          <a key={k} href={mm[2]} target="_blank" rel="noopener noreferrer">
            {mm[1]}
          </a>
        );
      else out.push(t);
    } else {
      const url = t.replace(/[.,;:!?]+$/, '');
      out.push(
        <a key={k} href={url} target="_blank" rel="noopener noreferrer">
          {url}
        </a>
      );
      if (url.length < t.length) out.push(t.slice(url.length));
    }
    last = i + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

type Block =
  | { k: 'p'; lines: string[] }
  | { k: 'ul'; items: string[] }
  | { k: 'ol'; items: string[] }
  | { k: 'pre'; text: string }
  | { k: 'h'; text: string }
  | { k: 'table'; head: string[]; rows: string[][] };

const isRow = (l: string) => /^\s*\|.*\|\s*$/.test(l);
const isSep = (l: string) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l);
const cells = (l: string) =>
  l
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((c) => c.trim());

function parse(source: string): Block[] {
  const lines = splitInlineSteps(source.replace(/\r\n/g, '\n')).split('\n');
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.trim().startsWith('```')) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) body.push(lines[i++]);
      i++;
      blocks.push({ k: 'pre', text: body.join('\n') });
      continue;
    }
    if (isRow(line) && i + 1 < lines.length && isSep(lines[i + 1])) {
      const head = cells(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && isRow(lines[i])) rows.push(cells(lines[i++]));
      blocks.push({ k: 'table', head, rows });
      continue;
    }
    const h = /^#{1,6}\s+(.*)$/.exec(line);
    if (h) {
      blocks.push({ k: 'h', text: h[1] });
      i++;
      continue;
    }
    const ol = /^\s*(?:\*{2})?\d{1,3}[.)](?:\*{2})?\s+(.*)$/;
    const ul = /^\s*[-*•]\s+(.*)$/;
    if (ol.test(line) || ul.test(line)) {
      const ordered = ol.test(line);
      const re = ordered ? ol : ul;
      const items: string[] = [];
      while (i < lines.length && re.test(lines[i]))
        (items.push((re.exec(lines[i]) as RegExpExecArray)[1]), i++);
      blocks.push(ordered ? { k: 'ol', items } : { k: 'ul', items });
      continue;
    }
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !ol.test(lines[i]) &&
      !ul.test(lines[i]) &&
      !/^#{1,6}\s/.test(lines[i]) &&
      !isRow(lines[i]) &&
      !lines[i].trim().startsWith('```')
    )
      para.push(lines[i++]);
    blocks.push({ k: 'p', lines: para });
  }
  return blocks;
}

export function Markdown({ text }: { text: string }) {
  return (
    <>
      {parse(text).map((b, i) => {
        if (b.k === 'pre')
          return (
            <pre key={i}>
              <code>{b.text}</code>
            </pre>
          );
        if (b.k === 'ul' || b.k === 'ol') {
          const List = b.k;
          return (
            <List key={i}>
              {b.items.map((it, j) => (
                <li key={j}>{inline(it, `${i}-${j}`)}</li>
              ))}
            </List>
          );
        }
        if (b.k === 'table')
          return (
            <div key={i} className="md-table">
              <table>
                <thead>
                  <tr>
                    {b.head.map((c, j) => (
                      <th key={j}>{inline(c, `${i}-h${j}`)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.rows.map((r, j) => (
                    <tr key={j}>
                      {r.map((c, k) => (
                        <td key={k}>{inline(c, `${i}-${j}-${k}`)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        if (b.k === 'h')
          return (
            <div key={i} className="md-p">
              <strong>{inline(b.text, `${i}`)}</strong>
            </div>
          );
        return (
          <div key={i} className="md-p">
            {b.lines.map((l, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {inline(l, `${i}-${j}`)}
              </span>
            ))}
          </div>
        );
      })}
    </>
  );
}
