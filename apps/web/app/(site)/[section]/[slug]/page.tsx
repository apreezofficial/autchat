import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ALL_PAGES, findPage } from '@/lib/nav';
import { products, routeNotes, scenarios } from '@/lib/marketing-pages';
import { PrimaryButton } from '@/components/Buttons';
import TextAnimate from '@/components/TextAnimate';
import { ContactForm, ServiceStatus } from '@/components/marketing/LivePages';
import WebhookExamples from '@/components/marketing/WebhookExamples';
import styles from '../../marketing.module.css';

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
  const description = page.item.desc;
  return { title, description, openGraph: { title, description, type: 'website' } };
}

export default async function MarketingPage({ params }: Props) {
  const { section, slug } = await params;
  const page = findPage(section, slug);
  if (!page) notFound();
  const { item, menu, category } = page;
  const product = section === 'products' ? products[slug] : undefined;
  const scenario = section === 'solutions' ? scenarios[slug] : undefined;
  const note = routeNotes[item.href];
  const related = category.groups
    .flatMap(({ items }) => items)
    .filter(({ href }) => href !== item.href)
    .slice(0, 3);

  return (
    <article className={styles.page}>
      <header className={styles.hero}>
        <p className={styles.eyebrow}>
          {menu.label} · {category.label}
        </p>
        <TextAnimate as="h1">{product?.[0] ?? item.title}</TextAnimate>
        <p>{item.desc}</p>
      </header>
      {product && (
        <>
          <div className={styles.visual} aria-label="Example workflow">
            <strong>{item.title}</strong>
            <ol>
              {product[1].split(' → ').map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
          <section className={styles.section}>
            <TextAnimate as="h2">What it helps you do</TextAnimate>
            <ul className={styles.grid}>
              {product[2].map((benefit) => (
                <li className={styles.card} key={benefit}>
                  {benefit}
                </li>
              ))}
            </ul>
          </section>
          <section className={styles.section}>
            <TextAnimate as="h2">How it works</TextAnimate>
            <ol>
              {product[3].map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
        </>
      )}
      {scenario && (
        <>
          <div className={styles.grid}>
            <section className={styles.card}>
              <TextAnimate as="h2">The problem</TextAnimate>
              <p>{scenario[0]}</p>
            </section>
            <section className={styles.card}>
              <TextAnimate as="h2">How autchat handles it</TextAnimate>
              <p>{scenario[1]}</p>
            </section>
          </div>
          <section className={`${styles.visual} ${styles.section}`}>
            <TextAnimate as="h2">Example conversation</TextAnimate>
            <p>
              <strong>Customer</strong>
              <br />
              {scenario[2]}
            </p>
            <p>
              <strong>Support</strong>
              <br />
              {scenario[3]}
            </p>
          </section>
        </>
      )}
      {note && (
        <section className={styles.card}>
          <TextAnimate as="h2">{section === 'company' ? 'Details' : 'Start here'}</TextAnimate>
          <p>{note}</p>
        </section>
      )}
      {item.href === '/company/contact' && <ContactForm />}
      {item.href === '/developers/status' && <ServiceStatus />}
      {item.href === '/developers/webhooks' && <WebhookExamples />}
      {(section === 'products' || section === 'solutions') && (
        <div className={styles.section}>
          <PrimaryButton href="/register">Get started</PrimaryButton>
        </div>
      )}
      {related.length > 0 && (
        <nav aria-label="Related pages" className={styles.section}>
          <TextAnimate as="h2">{`More in ${category.label}`}</TextAnimate>
          <div className={styles.grid}>
            {related.map((link) => (
              <Link className={styles.card} key={link.href} href={link.href}>
                {link.title} →
              </Link>
            ))}
          </div>
        </nav>
      )}
    </article>
  );
}
