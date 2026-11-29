// One place for the public address, social links and default descriptions. Safe to import from server code.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://autchat.apcodesphere.xyz'
).replace(/\/$/, '');
export const SITE_NAME = 'autchat';
export const TAGLINE = 'Conversations handled by AI and your team';
export const DESCRIPTION =
  'autchat is a live chat widget for your website and app. An AI assistant answers visitors in seconds, your team steps in from one inbox, and tickets, webhooks and an API come built in. Free to start.';

export const SOCIAL = {
  x: { handle: 'ex_developer__', url: 'https://x.com/ex_developer__' },
} as const;
