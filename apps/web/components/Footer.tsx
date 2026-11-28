import Link from 'next/link';
import { CookiePreferences, SiteLanguage } from './FooterPreferences';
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
            <CookiePreferences />
          </div>
          <SiteLanguage />
        </div>
      </div>
    </footer>
  );
}
