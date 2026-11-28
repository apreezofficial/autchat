// autchat is free to use, with unlimited AI agents and team seats. You pay only for extras: live agents (real people who answer chats for you) and a few premium features.
// ALL AMOUNTS AND FREE LIMITS BELOW ARE PLACEHOLDERS until pricing is decided. Change them here and every page updates.
export const PRICES_ARE_PLACEHOLDERS = true;
export const CURRENCY = '$';
/** Annual billing pays for 10 months out of 12. */
export const ANNUAL_MONTHS = 10;

export const freeIncludes = { agents: 'Unlimited', seats: 'Unlimited' };

export const included = [
  'Web chat widget and mobile SDK',
  'Every channel: WhatsApp, Telegram, Messenger, Instagram, SMS and email',
  'Team inbox, tickets and contacts',
  'Knowledge base for your AI agent',
  'Webhooks, REST API and custom tools',
  'Basic analytics and CSAT',
  'Two-step verification and roles',
  'Help center and community support',
] as const;

export type AddOn = {
  id: string;
  name: string;
  unit: string;
  /** Price per unit. For live agents the unit is an hour. */
  monthly: number;
  step: number;
  blurb: string;
};
export const addOns: AddOn[] = [
  {
    id: 'live',
    name: 'Live agents',
    unit: 'hour',
    monthly: 1,
    step: 10,
    blurb:
      'Trained people answer chats on your behalf, any hour of the day. Pay per hour of coverage, from $1.',
  },
];

export type Premium = { id: string; name: string; monthly: number; blurb: string; slugs: string[] };
export const premium: Premium[] = [
  {
    id: 'offline',
    name: 'Offline mode and on-device AI',
    monthly: 15,
    blurb: 'Mobile chat keeps working with no signal and answers common questions on the device.',
    slugs: ['offline-mode', 'on-device-ai'],
  },
  {
    id: 'sso',
    name: 'Single sign-on',
    monthly: 25,
    blurb: 'Sign your team in with SAML or OIDC and enforce it for everyone.',
    slugs: ['mfa-sso'],
  },
  {
    id: 'audit',
    name: 'Audit logs and long retention',
    monthly: 10,
    blurb: 'A searchable record of sensitive actions, and conversations kept for up to a year.',
    slugs: ['audit-logs'],
  },
  {
    id: 'analytics',
    name: 'Advanced analytics and exports',
    monthly: 12,
    blurb: 'Per-agent and per-channel reports, knowledge gaps and CSV export.',
    slugs: ['analytics'],
  },
  {
    id: 'brand',
    name: 'Remove “Powered by autchat”',
    monthly: 8,
    blurb: 'Show only your brand in the widget and in emails.',
    slugs: [],
  },
  {
    id: 'priority',
    name: 'Priority support',
    monthly: 20,
    blurb: 'Faster replies from our team and a direct line for urgent issues.',
    slugs: [],
  },
];

/** For product pages: is this feature free, or a paid extra? */
export function availability(slug: string): {
  kind: 'free' | 'premium' | 'addon';
  label: string;
  detail: string;
} {
  const p = premium.find((x) => x.slugs.includes(slug));
  if (p)
    return {
      kind: 'premium',
      label: 'Premium feature',
      detail: `${p.name} is an optional add-on (${CURRENCY}${p.monthly}/month, placeholder price).`,
    };
  if (slug === 'human-handoff' || slug === 'team-inbox' || slug === 'collaboration')
    return {
      kind: 'addon',
      label: 'Free, with live agents available',
      detail: `Unlimited AI agents and team seats are free. You can also hire live agents from ${CURRENCY}${addOns[0].monthly} per hour (placeholder price).`,
    };
  return { kind: 'free', label: 'Free', detail: 'Included in the free plan.' };
}

export const faqs: [string, string][] = [
  [
    'Is autchat really free?',
    'Yes. The widget, every channel, the inbox, tickets, contacts, the knowledge base, webhooks and the API are free. You only pay if you want live agents or a premium feature.',
  ],
  [
    'What do I get for free?',
    `Unlimited AI agents and team seats, plus everything listed above. There is no trial that expires.`,
  ],
  [
    'Do channel providers charge extra?',
    'Some providers bill for messages themselves, for example WhatsApp conversations and SMS. Those charges come from the provider, not from us.',
  ],
  [
    'Can I add one extra without changing everything else?',
    'Yes. Add or remove live agents and premium features at any time. Changes apply right away and billing is prorated.',
  ],
  [
    'What happens if I stop paying for an add-on?',
    'You keep your data. Live agents stop and premium features turn off. Your AI agents and seats keep working.',
  ],
];
