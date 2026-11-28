// Draft marketing values. Confirm amounts and entitlements before publishing.
export const plans = [
  {
    name: 'Free',
    monthly: 0,
    annual: 0,
    description: 'Explore the shared support workflow.',
    href: '/register',
  },
  {
    name: 'Growth',
    monthly: 49,
    annual: 39,
    description: 'Organize support across more channels.',
    href: '/register',
  },
  {
    name: 'Enterprise',
    monthly: null,
    annual: null,
    description: 'Discuss your rollout and security requirements.',
    href: '/company/contact',
  },
] as const;

export const comparison = [
  ['Recommended starting point', 'One channel', 'Multiple channels', 'Coordinated rollout'],
  [
    'Support workflow',
    'Shared inbox',
    'Inbox, tickets and routing',
    'Workspace access and governance review',
  ],
  [
    'AI rollout',
    'Try a focused agent',
    'Expand to recurring questions',
    'Review controls and escalation together',
  ],
] as const;
