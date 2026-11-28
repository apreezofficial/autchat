// Single source of truth for the navbar mega menus, the footer and every marketing page behind them.

export type IconName =
  | 'sparkle'
  | 'inbox'
  | 'chat'
  | 'phone'
  | 'shield'
  | 'users'
  | 'building'
  | 'code'
  | 'book'
  | 'life'
  | 'activity'
  | 'globe';

export type Item = { title: string; desc: string; href: string; badge?: 'New' | 'Popular' };
export type Group = { label?: string; items: Item[] };
export type Category = { label: string; icon: IconName; groups: Group[] };
export type Promo = {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  href: string;
  image: string;
};
export type Menu = { id: string; label: string; categories: Category[]; promo: Promo };

export const MENUS: Menu[] = [
  {
    id: 'products',
    label: 'Products',
    promo: {
      eyebrow: 'AI SUPPORT HUB',
      title: 'Hire agents. Train them. Ship them everywhere.',
      body: 'Build AI agents for support, payments and sales, then put them on your site, app and chat channels.',
      cta: 'Explore AI agents',
      href: '/products/ai-agents',
      image: '/images/nav/promo-products.png',
    },
    categories: [
      {
        label: 'AI and automation',
        icon: 'sparkle',
        groups: [
          {
            items: [
              {
                title: 'AI Agents',
                badge: 'New',
                desc: 'Support, payment and sales agents with their own tone and speed.',
                href: '/products/ai-agents',
              },
              {
                title: 'Smart Routing',
                desc: 'Send every chat to the right agent or teammate.',
                href: '/products/smart-routing',
              },
              {
                title: 'Knowledge Base',
                desc: 'Teach agents from your site, files and FAQs.',
                href: '/products/knowledge-base',
              },
              {
                title: 'Custom Tools',
                desc: 'Let agents look up orders and call your own APIs.',
                href: '/products/custom-tools',
              },
              {
                title: 'Human Handoff',
                desc: 'Pass chats to your team with a full summary.',
                href: '/products/human-handoff',
              },
              {
                title: 'Agent Playground',
                desc: 'Test agents safely before they go live.',
                href: '/products/agent-playground',
              },
            ],
          },
          {
            label: 'Create and grow',
            items: [
              {
                title: 'Agent Builder',
                badge: 'Popular',
                desc: 'Describe what you need and we set the agent up.',
                href: '/products/agent-builder',
              },
              {
                title: 'Proactive Messages',
                desc: 'Start conversations based on page and behavior.',
                href: '/products/proactive-messages',
              },
            ],
          },
        ],
      },
      {
        label: 'Inbox and tickets',
        icon: 'inbox',
        groups: [
          {
            items: [
              {
                title: 'Team Inbox',
                desc: 'Every channel in one live inbox.',
                href: '/products/team-inbox',
              },
              {
                title: 'Tickets and SLAs',
                desc: 'Auto-created tickets with timers and assignment.',
                href: '/products/tickets',
              },
              {
                title: 'Contacts',
                desc: 'One profile per person across every channel.',
                href: '/products/contacts',
              },
              {
                title: 'Notes and Collaboration',
                desc: 'Internal notes, mentions and canned replies.',
                href: '/products/collaboration',
              },
              {
                title: 'Analytics',
                desc: 'Response time, AI resolution rate and CSAT.',
                href: '/products/analytics',
              },
              {
                title: 'Email Support',
                desc: 'Send and receive email, including documents.',
                href: '/products/email-support',
              },
            ],
          },
        ],
      },
      {
        label: 'Channels',
        icon: 'chat',
        groups: [
          {
            items: [
              {
                title: 'Web Widget',
                desc: 'One script tag, fully themed to your brand.',
                href: '/products/web-widget',
              },
              {
                title: 'WhatsApp',
                desc: 'Answer on WhatsApp with templates and the 24h window handled.',
                href: '/products/whatsapp',
              },
              {
                title: 'Telegram',
                desc: 'Connect a bot in minutes and reply from one inbox.',
                href: '/products/telegram',
              },
              {
                title: 'Messenger and Instagram',
                desc: 'Meet customers on Meta platforms.',
                href: '/products/meta-channels',
              },
              {
                title: 'SMS',
                desc: 'Reach customers by text, with opt-out handling.',
                href: '/products/sms',
              },
              {
                title: 'Channel Hub',
                desc: 'See and manage every connection in one place.',
                href: '/products/channel-hub',
              },
            ],
          },
        ],
      },
      {
        label: 'Mobile and SDKs',
        icon: 'phone',
        groups: [
          {
            items: [
              {
                title: 'Mobile SDK',
                desc: 'Drop-in chat for iOS, Android and React Native.',
                href: '/products/mobile-sdk',
              },
              {
                title: 'Offline Mode',
                badge: 'New',
                desc: 'Chat keeps working with no signal, then syncs.',
                href: '/products/offline-mode',
              },
              {
                title: 'Push Notifications',
                desc: 'Bring users back when a reply arrives.',
                href: '/products/push-notifications',
              },
              {
                title: 'On-device AI',
                desc: 'Answer common questions locally with the on-device SDK.',
                href: '/products/on-device-ai',
              },
            ],
          },
        ],
      },
      {
        label: 'Security and admin',
        icon: 'shield',
        groups: [
          {
            items: [
              {
                title: 'Roles and Permissions',
                desc: 'Owner, admin, agent and viewer access.',
                href: '/products/roles',
              },
              {
                title: 'MFA and SSO',
                desc: 'Authenticator apps, passkeys and single sign-on.',
                href: '/products/mfa-sso',
              },
              {
                title: 'Audit Logs',
                desc: 'Every sensitive action recorded and searchable.',
                href: '/products/audit-logs',
              },
              {
                title: 'Data and Privacy',
                desc: 'Retention controls, export and delete tools.',
                href: '/products/data-privacy',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'solutions',
    label: 'Solutions',
    promo: {
      eyebrow: 'CUSTOMER STORIES',
      title: 'See how teams answer faster with autchat.',
      body: 'From payments to retail, find the setup that fits how your team works.',
      cta: 'Browse solutions',
      href: '/solutions/customer-support',
      image: '/images/nav/promo-solutions.png',
    },
    categories: [
      {
        label: 'By team',
        icon: 'users',
        groups: [
          {
            items: [
              {
                title: 'Customer Support',
                desc: 'Resolve more chats without growing the team.',
                href: '/solutions/customer-support',
              },
              {
                title: 'Payment Support',
                desc: 'Handle failed payments, refunds and disputes safely.',
                href: '/solutions/payment-support',
              },
              {
                title: 'Sales and Lead Capture',
                desc: 'Qualify visitors and book calls automatically.',
                href: '/solutions/sales',
              },
              {
                title: 'Onboarding',
                desc: 'Guide new users through setup in chat.',
                href: '/solutions/onboarding',
              },
            ],
          },
        ],
      },
      {
        label: 'By industry',
        icon: 'building',
        groups: [
          {
            items: [
              {
                title: 'Fintech and Payments',
                desc: 'Secure, compliant support for money products.',
                href: '/solutions/fintech',
              },
              {
                title: 'E-commerce',
                desc: 'Order status, returns and product questions.',
                href: '/solutions/ecommerce',
              },
              {
                title: 'SaaS',
                desc: 'In-app help, bug reports and feedback.',
                href: '/solutions/saas',
              },
              {
                title: 'Education',
                desc: 'Answer student and parent questions around the clock.',
                href: '/solutions/education',
              },
              {
                title: 'Healthcare',
                desc: 'Appointments and general questions with care for privacy.',
                href: '/solutions/healthcare',
              },
              {
                title: 'Travel and Hospitality',
                desc: 'Bookings, changes and guest requests.',
                href: '/solutions/travel',
              },
            ],
          },
        ],
      },
      {
        label: 'By size',
        icon: 'activity',
        groups: [
          {
            items: [
              {
                title: 'Startups',
                desc: 'Launch support in an afternoon.',
                href: '/solutions/startups',
              },
              {
                title: 'Growing teams',
                desc: 'Routing, SLAs and reporting as volume grows.',
                href: '/solutions/growing-teams',
              },
              {
                title: 'Enterprise',
                desc: 'SSO, audit logs and custom limits.',
                href: '/solutions/enterprise',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'developers',
    label: 'Developers',
    promo: {
      eyebrow: 'DEVELOPER HUB',
      title: 'Build on autchat with a clean API and real SDKs.',
      body: 'REST API, signed webhooks, and SDKs for web, React Native, iOS, Android and your server.',
      cta: 'Read the docs',
      href: '/developers/documentation',
      image: '/images/nav/promo-developers.png',
    },
    categories: [
      {
        label: 'Build',
        icon: 'code',
        groups: [
          {
            items: [
              {
                title: 'API Reference',
                desc: 'Every endpoint, request and response.',
                href: '/developers/api-reference',
              },
              {
                title: 'SDKs',
                desc: 'Web, React Native, iOS, Android and server libraries.',
                href: '/developers/sdks',
              },
              {
                title: 'Webhooks',
                desc: 'Signed events with retries and replay.',
                href: '/developers/webhooks',
              },
              {
                title: 'Authentication',
                desc: 'Keys, tokens, OAuth and identity verification.',
                href: '/developers/authentication',
              },
              {
                title: 'Custom Tools',
                desc: 'Give agents safe access to your systems.',
                href: '/developers/custom-tools',
              },
              {
                title: 'Realtime API',
                desc: 'WebSocket events for live chat.',
                href: '/developers/realtime',
              },
            ],
          },
        ],
      },
      {
        label: 'Learn',
        icon: 'book',
        groups: [
          {
            items: [
              {
                title: 'Documentation',
                desc: 'Guides for every product and channel.',
                href: '/developers/documentation',
              },
              {
                title: 'Quickstarts',
                desc: 'First message in under ten minutes.',
                href: '/developers/quickstarts',
              },
              {
                title: 'Sample Apps',
                desc: 'Working examples for web and mobile.',
                href: '/developers/sample-apps',
              },
              {
                title: 'Changelog',
                desc: 'What shipped and what changed.',
                href: '/developers/changelog',
              },
            ],
          },
        ],
      },
      {
        label: 'Platform',
        icon: 'activity',
        groups: [
          {
            items: [
              {
                title: 'Status',
                desc: 'Live health of our platform and providers.',
                href: '/developers/status',
              },
              {
                title: 'Rate Limits',
                desc: 'Limits, quotas and best practices.',
                href: '/developers/rate-limits',
              },
              {
                title: 'Sandbox',
                desc: 'Test keys and a safe place to try things.',
                href: '/developers/sandbox',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'resources',
    label: 'Resources',
    promo: {
      eyebrow: 'LEARN AND GROW',
      title: 'Guides, templates and stories to help you get more from chat.',
      body: 'Practical playbooks from teams who run support at scale.',
      cta: 'Explore resources',
      href: '/resources/guides',
      image: '/images/nav/promo-resources.png',
    },
    categories: [
      {
        label: 'Learn',
        icon: 'book',
        groups: [
          {
            items: [
              {
                title: 'Blog',
                desc: 'Product news and support playbooks.',
                href: '/resources/blog',
              },
              {
                title: 'Guides',
                desc: 'Step by step help for common setups.',
                href: '/resources/guides',
              },
              {
                title: 'Case Studies',
                desc: 'How teams cut response times.',
                href: '/resources/case-studies',
              },
              {
                title: 'Templates',
                desc: 'Agent prompts, flows and email templates.',
                href: '/resources/templates',
              },
            ],
          },
        ],
      },
      {
        label: 'Help',
        icon: 'life',
        groups: [
          {
            items: [
              {
                title: 'Help Center',
                desc: 'Answers to common questions.',
                href: '/resources/help-center',
              },
              {
                title: 'Contact Support',
                desc: 'Talk to a real person.',
                href: '/resources/contact-support',
              },
              {
                title: 'Community',
                desc: 'Ask questions and share ideas.',
                href: '/resources/community',
              },
            ],
          },
        ],
      },
      {
        label: 'Company',
        icon: 'building',
        groups: [
          {
            items: [
              { title: 'About', desc: 'Who we are and why we build this.', href: '/company/about' },
              { title: 'Careers', desc: 'Join the team.', href: '/company/careers' },
              { title: 'Contact', desc: 'Sales and partnerships.', href: '/company/contact' },
              { title: 'Security', desc: 'How we protect your data.', href: '/company/security' },
              { title: 'Terms', desc: 'The rules of using autchat.', href: '/company/terms' },
              { title: 'Privacy', desc: 'How we handle personal data.', href: '/company/privacy' },
            ],
          },
        ],
      },
    ],
  },
];

export type Found = { item: Item; menu: Menu; category: Category; section: string; slug: string };

export const ALL_PAGES: Found[] = MENUS.flatMap((menu) =>
  menu.categories.flatMap((category) =>
    category.groups.flatMap((g) =>
      g.items.map((item) => {
        const [section, slug] = item.href.replace(/^\//, '').split('/');
        return { item, menu, category, section, slug };
      })
    )
  )
);

export function findPage(section: string, slug: string) {
  return ALL_PAGES.find((p) => p.section === section && p.slug === slug);
}
