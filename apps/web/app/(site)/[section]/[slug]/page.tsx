import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ALL_PAGES, MENUS, findPage } from '@/lib/nav';
import { availability } from '@/lib/pricing';
import { products, type ProductContent } from '@/lib/pages/products';
import { solutions } from '@/lib/pages/solutions';
import { docs } from '@/lib/pages/docs';
import { slug as hslug } from '@/lib/slug';
import { DocToc, DocsAgent, type DocIndexItem } from '@/components/marketing/DocTools';
import {
  Availability,
  Convo,
  CtaBand,
  Faq,
  Features,
  Heading,
  Hero,
  Related,
  Section,
  Steps,
  Visual,
  type IconName,
} from '@/components/marketing/blocks';
import DocBlocks from '@/components/marketing/DocBlocks';
import '@/components/marketing/mk.css';

type Props = { params: Promise<{ section: string; slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return ALL_PAGES.map(({ section, slug }) => ({ section, slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section, slug } = await params;
  const page = findPage(section, slug);
  if (!page) return {};
  const title = `${page.item.title} · autchat`;
  return {
    title,
    description: page.item.desc,
    openGraph: { title, description: page.item.desc, type: 'website' },
  };
}

// A believable page for any product that has no hand-written content yet, built from its siblings in the menu.
function fallbackProduct(page: NonNullable<ReturnType<typeof findPage>>): ProductContent {
  const siblings = page.category.groups
    .flatMap((g) => g.items)
    .filter((i) => i.href !== page.item.href)
    .slice(0, 3);
  const icons: IconName[] = ['sparkle', 'chat', 'shield'];
  const cat = page.category.label;
  const visual: ProductContent['visual'] =
    cat === 'Channels'
      ? {
          kind: 'chat',
          title: page.item.title,
          messages: [
            { from: 'you', text: 'Hi, can you help me with my order?' },
            { from: 'ai', tag: 'AI agent', text: 'Of course. What is your order number?' },
          ],
        }
      : cat === 'Inbox and tickets'
        ? {
            kind: 'list',
            title: page.item.title,
            rows: [
              { title: 'Sarah K', meta: 'I can’t find my order confirmation', chip: 'Open' },
              {
                title: 'Amir Hassan',
                meta: 'Damaged item received',
                chip: 'Waiting',
                tone: 'warn',
              },
            ],
          }
        : cat === 'Mobile and SDKs'
          ? {
              kind: 'flow',
              title: page.item.title,
              nodes: ['Install the SDK', 'Initialize with your public key', 'Open the chat'],
            }
          : {
              kind: 'settings',
              title: page.item.title,
              rows: [
                { label: 'Enabled', on: true },
                { label: 'Applies to', value: 'All agents' },
              ],
            };
  return {
    headline: page.item.title,
    sub: page.item.desc,
    visual,
    features: siblings.map((s, i) => [icons[i], s.title, s.desc] as [IconName, string, string]),
    steps: [
      ['Open it in your dashboard', `Find ${page.item.title} under ${cat}.`],
      ['Set it up', 'Choose the options that fit your team.'],
      ['Go live', 'Turn it on for your customers.'],
    ],
    faq: [['Is it free?', 'The core platform is free. See pricing for the optional extras.']],
  };
}

export default async function MarketingPage({ params }: Props) {
  const { section, slug } = await params;
  const page = findPage(section, slug);
  if (!page) notFound();
  const { item, menu, category } = page;
  const eyebrow = `${menu.label} · ${category.label}`;
  const related = category.groups
    .flatMap((g) => g.items)
    .filter((i) => i.href !== item.href)
    .slice(0, 3);

  /* ---------- products ---------- */
  if (section === 'products') {
    const c = products[slug] ?? fallbackProduct(page);
    const av = availability(slug);
    return (
      <div className="mk">
        <Hero eyebrow={eyebrow} title={c.headline} sub={c.sub}>
          <Availability {...av} />
          <Visual spec={c.visual} />
        </Hero>
        <Section>
          <Heading title="What you get" />
          <Features items={c.features} />
        </Section>
        <Section tint>
          <Heading title="How it works" />
          <Steps items={c.steps} />
        </Section>
        {c.faq.length > 0 && (
          <Section>
            <Heading title="Questions" center />
            <Faq items={c.faq} />
          </Section>
        )}
        {related.length > 0 && (
          <Section tint>
            <Heading title={`More in ${category.label}`} />
            <Related items={related} />
          </Section>
        )}
        <CtaBand />
      </div>
    );
  }

  /* ---------- solutions ---------- */
  const s = section === 'solutions' ? solutions[slug] : undefined;
  if (s) {
    return (
      <div className="mk">
        <Hero eyebrow={eyebrow} title={s.headline} sub={s.sub} />
        <Section>
          <div className="mk-split">
            <div>
              <p className="mk-eyebrow" style={{ marginBottom: 14 }}>
                <i />
                The problem
              </p>
              <p className="mk-problem">{s.problem}</p>
            </div>
            <Convo title={s.convo.title} messages={s.convo.messages} />
          </div>
        </Section>
        <Section tint>
          <Heading title="How autchat helps" />
          <ol className="mk-list">
            {s.how.map(([t, b], i) => (
              <li key={t}>
                <span className="n">{i + 1}</span>
                <div>
                  <strong>{t}</strong>
                  <span>{b}</span>
                </div>
              </li>
            ))}
          </ol>
        </Section>
        <Section>
          <Heading title="What changes" />
          <ul className="mk-ticks">
            {s.outcomes.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </Section>
        {related.length > 0 && (
          <Section tint>
            <Heading title="Related solutions" />
            <Related items={related} />
          </Section>
        )}
        <CtaBand />
      </div>
    );
  }

  /* ---------- docs, resources, company ---------- */
  const d = docs[`${section}/${slug}`];
  if (d && d.layout === 'doc') {
    const groups = MENUS.find((m) => m.id === section)?.categories ?? [];
    const headings = d.blocks.flatMap((x) =>
      x.t === 'h2' || x.t === 'h3'
        ? [{ id: hslug(x.text), text: x.text, level: x.t === 'h2' ? (2 as const) : (3 as const) }]
        : []
    );
    // Every kind of block as plain text, including tables and code, so "Copy page" and the docs
    // assistant see the same facts a reader sees (header names, paths, limits).
    const plain = (bl: (typeof d.blocks)[number]): string => {
      switch (bl.t) {
        case 'h2':
        case 'h3':
        case 'p':
        case 'callout':
          return bl.text;
        case 'ul':
        case 'ol':
          return bl.items.map((i) => `- ${i}`).join('\n');
        case 'table':
          return [bl.head.join(' | '), ...bl.rows.map((r) => r.join(' | '))].join('\n');
        case 'code':
          return (
            bl.tabs.map((t) => `${t.label}:\n${t.code}`).join('\n') +
            (bl.caption ? `\n${bl.caption}` : '')
          );
        case 'cards':
          return bl.items.map((i) => `${i.title}: ${i.body}`).join('\n');
        default:
          return '';
      }
    };
    const copy = `${d.title}\n\n${d.intro}\n\n${d.blocks.map(plain).filter(Boolean).join('\n\n')}`;
    const index: DocIndexItem[] = Object.entries(docs).map(([k, v]) => ({
      title: v.title,
      href: `/${k}`,
      intro: v.intro,
      text: v.blocks.map(plain).filter(Boolean).join('\n').slice(0, 6000),
    }));
    const tabs = (MENUS.find((m) => m.id === section)?.categories ?? []).slice(0, 5);
    return (
      <div className="mk">
        <div className="dt-bar">
          <div className="mk-wrap">
            <nav aria-label="Sections">
              {tabs.map((t) => {
                const first = t.groups[0]?.items[0];
                const on = t.groups.some((g) => g.items.some((i) => i.href === item.href));
                return (
                  <Link key={t.label} href={first?.href ?? '#'} className={on ? 'on' : ''}>
                    {t.label}
                  </Link>
                );
              })}
            </nav>
            <DocsAgent index={index} />
          </div>
        </div>
        <div className="mk-wrap mk-doc">
          <nav className="mk-side" aria-label="Developer docs">
            {groups.map((g) => (
              <div key={g.label}>
                <p>{g.label}</p>
                {g.groups
                  .flatMap((x) => x.items)
                  .map((i) => (
                    <Link
                      key={i.href}
                      href={i.href}
                      className={i.href === item.href ? 'on' : ''}
                      aria-current={i.href === item.href ? 'page' : undefined}
                    >
                      {i.title}
                    </Link>
                  ))}
              </div>
            ))}
          </nav>
          <article className="mk-article">
            <span className="mk-eyebrow">
              <i />
              {eyebrow}
            </span>
            <h1>{d.title}</h1>
            <p className="intro">{d.intro}</p>
            <DocBlocks blocks={d.blocks} />
          </article>
          <DocToc headings={headings} copy={copy} />
        </div>
      </div>
    );
  }
  if (d) {
    return (
      <div className="mk">
        <div className="mk-wrap">
          <article className="mk-prose mk-article">
            <span className="mk-eyebrow">
              <i />
              {eyebrow}
            </span>
            <h1>{d.title}</h1>
            <p className="intro">{d.intro}</p>
            <DocBlocks blocks={d.blocks} />
          </article>
        </div>
      </div>
    );
  }

  // Should not happen: every route in lib/nav.ts has content.
  return (
    <div className="mk">
      <Hero eyebrow={eyebrow} title={item.title} sub={item.desc} />
      <CtaBand />
    </div>
  );
}
