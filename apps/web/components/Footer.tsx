import Link from 'next/link';
import { CookiePreferences, SiteLanguage } from './FooterPreferences';
import { SOCIAL } from '@/lib/seo';
import styles from './Footer.module.css';

type FooterGroupProps = {
  title: string;
  links: readonly (readonly [label: string, href: string])[];
};

const columns = [
  [
    {
      title: 'Products',
      links: [
        ['AI agents', '/products/ai-agents'],
        ['Team inbox', '/products/team-inbox'],
        ['Tickets', '/products/tickets'],
        ['Knowledge base', '/products/knowledge-base'],
      ],
    },
    {
      title: 'Channels',
      links: [
        ['Web widget', '/products/web-widget'],
        ['WhatsApp', '/products/whatsapp'],
        ['Telegram', '/products/telegram'],
      ],
    },
  ],
  [
    {
      title: 'Solutions',
      links: [
        ['Customer support', '/solutions/customer-support'],
        ['Payment support', '/solutions/payment-support'],
        ['Sales', '/solutions/sales'],
        ['Enterprise', '/solutions/enterprise'],
      ],
    },
  ],
  [
    {
      title: 'Developers',
      links: [
        ['Documentation', '/developers/documentation'],
        ['API reference', '/developers/api-reference'],
        ['SDKs', '/developers/sdks'],
        ['Webhooks', '/developers/webhooks'],
        ['Changelog', '/developers/changelog'],
      ],
    },
  ],
  [
    {
      title: 'Resources',
      links: [
        ['Blog', '/resources/blog'],
        ['Guides', '/resources/guides'],
        ['Templates', '/resources/templates'],
      ],
    },
    {
      title: 'Support',
      links: [
        ['Help center', '/resources/help-center'],
        ['Contact support', '/resources/contact-support'],
      ],
    },
  ],
  [
    {
      title: 'Company',
      links: [
        ['About', '/company/about'],
        ['Careers', '/company/careers'],
        ['Contact', '/company/contact'],
        ['Security', '/company/security'],
      ],
    },
    {
      title: 'Policies',
      links: [
        ['Terms of service', '/company/terms'],
        ['Privacy policy', '/company/privacy'],
      ],
    },
  ],
] as const satisfies readonly (readonly FooterGroupProps[])[];

function FooterGroup({ title, links }: FooterGroupProps) {
  return (
    <div className={styles.group}>
      <h2>{title}</h2>
      <ul>
        {links.map(([label, href]) => (
          <li key={href}>
            <Link href={href}>{label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <nav className={styles.directory} aria-label="Footer">
          {columns.map((column) => (
            <div key={column[0].title} className={styles.column}>
              {column.map((group) => (
                <FooterGroup key={group.title} {...group} />
              ))}
            </div>
          ))}
        </nav>
        <div className={styles.bottom}>
          <Link href="/" className={styles.brand}>
            autchat
          </Link>
          <div className={styles.utility}>
            <small>© {new Date().getFullYear()} autchat</small>
            <a
              href={SOCIAL.x.url}
              target="_blank"
              rel="noopener noreferrer me"
              aria-label="autchat on X"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M18.244 2H21.5l-7.19 8.22L22.75 22h-6.6l-5.17-6.76L5.06 22H1.8l7.7-8.8L1.5 2h6.77l4.67 6.17L18.244 2Zm-1.16 18h1.83L7.01 3.9H5.05L17.084 20Z" />
              </svg>
              @{SOCIAL.x.handle}
            </a>
            <CookiePreferences />
          </div>
          <SiteLanguage />
        </div>
      </div>
    </footer>
  );
}
