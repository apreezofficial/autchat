import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ALL_PAGES, findPage } from '@/lib/nav';
import { PrimaryButton, SecondaryButton } from '@/components/Buttons';
import TextAnimate from '@/components/TextAnimate';

export const dynamicParams = false;

export function generateStaticParams() {
  return ALL_PAGES.map((p) => ({ section: p.section, slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string; slug: string }>;
}) {
  const { section, slug } = await params;
  const page = findPage(section, slug);
  return page ? { title: `${page.item.title} · autchat`, description: page.item.desc } : {};
}

// Generic marketing page for every navbar link. Replace per page with real content as it is written.
export default async function MarketingPage({
  params,
}: {
  params: Promise<{ section: string; slug: string }>;
}) {
  const { section, slug } = await params;
  const page = findPage(section, slug);
  if (!page) notFound();
  const { item, menu, category } = page;
  const related = category.groups
    .flatMap((g) => g.items)
    .filter((i) => i.href !== item.href)
    .slice(0, 6);

  return (
    <article style={{ maxWidth: 1000, margin: '0 auto', padding: '72px var(--gutter) 96px' }}>
      <p
        style={{
          margin: 0,
          fontSize: 14,
          fontWeight: 600,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          color: 'rgb(10 12 16 / 0.5)',
        }}
      >
        {menu.label} · {category.label}
      </p>
      <TextAnimate
        as="h1"
        animation="slideUp"
        by="word"
        style={{
          margin: '12px 0 16px',
          fontSize: 'clamp(2.25rem, 4.5vw, 3.75rem)',
          lineHeight: 1.05,
          letterSpacing: '-0.028em',
        }}
      >
        {item.title}
      </TextAnimate>
      <p
        style={{
          margin: 0,
          maxWidth: 640,
          fontSize: 20,
          lineHeight: 1.5,
          color: 'rgb(10 12 16 / 0.66)',
        }}
      >
        {item.desc}
      </p>
      <div style={{ display: 'flex', gap: 12, margin: '32px 0 48px', flexWrap: 'wrap' }}>
        <PrimaryButton href="/register">Get started</PrimaryButton>
        <SecondaryButton href="/company/contact">Talk to us</SecondaryButton>
      </div>
      <div
        style={{
          height: 340,
          borderRadius: 24,
          border: '1px solid var(--stroke)',
          backgroundImage: `url(/images/pages/${section}.png), linear-gradient(135deg, #141415, #1f2a44)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        role="img"
        aria-label=""
      />
      <p
        style={{
          margin: '40px 0 0',
          maxWidth: 640,
          fontSize: 17,
          lineHeight: 1.6,
          color: 'rgb(10 12 16 / 0.7)',
        }}
      >
        Full details for {item.title} are coming soon.
      </p>
      {related.length > 0 && (
        <section style={{ marginTop: 56 }}>
          <TextAnimate
            as="h2"
            animation="slideUp"
            by="word"
            style={{ fontSize: 22 }}
          >{`More in ${category.label}`}</TextAnimate>
          <ul
            style={{
              padding: 0,
              listStyle: 'none',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: 16,
            }}
          >
            {related.map((r) => (
              <li
                key={r.href}
                style={{ border: '1px solid var(--stroke)', borderRadius: 16, padding: 18 }}
              >
                <Link href={r.href}>
                  <strong>{r.title}</strong>
                  <br />
                  <span style={{ color: 'rgb(10 12 16 / 0.6)', fontSize: 14 }}>{r.desc}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
