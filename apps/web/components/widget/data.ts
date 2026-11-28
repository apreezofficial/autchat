// Content for the on-site chat widget. Everything here describes features autchat actually offers.

export type Article = { id: string; title: string; body: string };
export type HelpCategory = { id: string; title: string; icon: string; articles: Article[] };

export const ICONS = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z',
  book: 'M5 4h9a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4z M5 16a4 4 0 0 1 4-4h9',
  bulb: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z',
  mega: 'M3 11v3a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z M15 8a5 5 0 0 1 0 8 M18 5.5a9 9 0 0 1 0 13',
  x: 'M6 6l12 12 M18 6 6 18',
  pen: 'M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z M13.5 6.5l4 4',
  search: 'M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16z M21 21l-4.3-4.3',
  sliders: 'M4 6h10 M18 6h2 M4 12h4 M12 12h8 M4 18h12 M20 18h0 M14 4v4 M8 10v4 M16 16v4',
  up: 'M12 19V6 M6 12l6-6 6 6',
  plus: 'M12 5v14 M5 12h14',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  chev: 'M9 6l6 6-6 6',
  back: 'M15 5l-7 7 7 7',
  arrow: 'M5 12h14 M13 6l6 6-6 6',
  file: 'M7 3h7l5 5v13H7z M14 3v5h5 M9 13h6 M9 17h6',
  code: 'M8 8l-4 4 4 4 M16 8l4 4-4 4 M13.5 6l-3 12',
  phone: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z M11 18h2',
  shield: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z',
  inbox: 'M4 13l2-8h12l2 8v6H4z M4 13h5l1 2h4l1-2h5',
  sparkle: 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z',
  life: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M5.6 5.6l3.2 3.2 M15.2 15.2l3.2 3.2 M18.4 5.6l-3.2 3.2 M8.8 15.2l-3.2 3.2',
  mail: 'M3 6h18v12H3z M3 7l9 6 9-6',
  gift: 'M20 12v9H4v-9 M2 7h20v5H2z M12 22V7 M12 7H8a2.5 2.5 0 1 1 0-5c2 0 4 5 4 5z M12 7h4a2.5 2.5 0 1 0 0-5c-2 0-4 5-4 5z',
} as const;

export const HELP: HelpCategory[] = [
  {
    id: 'start',
    title: 'Getting started',
    icon: ICONS.file,
    articles: [
      {
        id: 'a1',
        title: 'Create your account',
        body: 'Sign up with Google, GitHub or an emailed code. There is no password to remember. Add your company name and you land in your dashboard.',
      },
      {
        id: 'a2',
        title: 'Install the chat widget',
        body: 'Copy the one-line script from Widget settings and paste it before the closing body tag of your site. The widget appears automatically and uses your brand color and greeting.',
      },
      {
        id: 'a3',
        title: 'Invite your team',
        body: 'Go to Team, enter an email address and pick a role: owner, admin, agent or viewer. Invitees get a sign-in link.',
      },
    ],
  },
  {
    id: 'channels',
    title: 'Channels',
    icon: ICONS.chat,
    articles: [
      {
        id: 'b1',
        title: 'Connect a Telegram bot',
        body: 'Create a bot with BotFather, copy its token and paste it under Channels, Telegram. We register the webhook for you. Send a test message to confirm.',
      },
      {
        id: 'b2',
        title: 'Connect WhatsApp',
        body: 'Complete the Meta signup from Channels, WhatsApp. Free-form replies work within 24 hours of the customer’s last message. After that, send an approved template.',
      },
      {
        id: 'b3',
        title: 'Email in and out',
        body: 'Add your sender domain and the DNS records we show you. Customers can email your support address and replies appear in the same inbox, threaded.',
      },
      {
        id: 'b4',
        title: 'Messenger, Instagram and SMS',
        body: 'Connect Messenger and Instagram with a sign-in, and SMS with your provider’s credentials. SMS honors STOP replies automatically.',
      },
    ],
  },
  {
    id: 'agents',
    title: 'AI agents',
    icon: ICONS.sparkle,
    articles: [
      {
        id: 'c1',
        title: 'Create an agent',
        body: 'Choose a type such as support, payments or sales, then set its tone, response time and the knowledge it may use. Test it in the playground before publishing.',
      },
      {
        id: 'c2',
        title: 'Set tone and response time',
        body: 'Pick friendly, formal, concise, playful or empathetic. Response time can be instant, a fixed delay, or human-like, scaled to the length of the reply.',
      },
      {
        id: 'c3',
        title: 'Hand over to a human',
        body: 'Agents hand over when the customer asks, when confidence is low or on keywords you choose. The teammate sees an AI summary of the chat.',
      },
    ],
  },
  {
    id: 'inbox',
    title: 'Inbox and tickets',
    icon: ICONS.inbox,
    articles: [
      {
        id: 'd1',
        title: 'How tickets are created',
        body: 'AI agents can create tickets from a conversation, and rules can create them from keywords or long waits. Each ticket gets a subject, priority and an SLA timer.',
      },
      {
        id: 'd2',
        title: 'Take over from the AI',
        body: 'Open any AI-handled chat and choose Take over. You can hand it back at any time or resolve it.',
      },
      {
        id: 'd3',
        title: 'Send a document by email',
        body: 'In a conversation, choose Send document by email and pick a file from your library. It goes out from your own domain.',
      },
    ],
  },
  {
    id: 'api',
    title: 'Webhooks and API',
    icon: ICONS.code,
    articles: [
      {
        id: 'e1',
        title: 'Webhook events',
        body: 'Subscribe to events such as ticket.created, conversation.resolved and message.created. Each request is signed so you can verify it came from us.',
      },
      {
        id: 'e2',
        title: 'Verify a webhook signature',
        body: 'Compute an HMAC SHA-256 of the timestamp and raw body with your webhook secret, compare it to the signature header, and reject requests older than five minutes.',
      },
      {
        id: 'e3',
        title: 'Custom tools',
        body: 'Register your own endpoints, such as an order lookup, with a JSON schema. Agents can then call them when a customer asks.',
      },
    ],
  },
  {
    id: 'mobile',
    title: 'Mobile and offline',
    icon: ICONS.phone,
    articles: [
      {
        id: 'f1',
        title: 'Add the mobile SDK',
        body: 'Install the SDK for React Native, iOS or Android and initialize it with your public key. Push notifications bring users back when a reply arrives.',
      },
      {
        id: 'f2',
        title: 'How offline mode works',
        body: 'Messages are saved on the device and an on-device model answers common questions from a downloaded knowledge pack. When the connection returns, everything syncs.',
      },
    ],
  },
  {
    id: 'security',
    title: 'Account and security',
    icon: ICONS.shield,
    articles: [
      {
        id: 'g1',
        title: 'Two-step verification',
        body: 'Turn on an authenticator app or a passkey from your profile. Admins can require it for the whole team.',
      },
      {
        id: 'g2',
        title: 'Roles and permissions',
        body: 'Owners manage billing, admins manage everything else, agents handle conversations and viewers have read-only access.',
      },
    ],
  },
];

export type Idea = {
  id: string;
  title: string;
  body: string;
  author: string;
  votes: number;
  status: 'open' | 'planned' | 'shipped';
};
export const IDEAS: Idea[] = [
  {
    id: 'i1',
    title: 'Slack notifications for new tickets',
    body: 'Post a message to a Slack channel whenever a ticket is created or an SLA is about to be missed.',
    author: 'Ada O.',
    votes: 48,
    status: 'planned',
  },
  {
    id: 'i2',
    title: 'Export conversations to CSV',
    body: 'Download a date range of conversations with channel, agent and resolution details.',
    author: 'Tunde A.',
    votes: 31,
    status: 'open',
  },
  {
    id: 'i3',
    title: 'Dark mode for the dashboard',
    body: 'A dark theme for agents who work late shifts.',
    author: 'Mia K.',
    votes: 27,
    status: 'open',
  },
  {
    id: 'i4',
    title: 'Voice notes in the widget',
    body: 'Let visitors record a short voice note instead of typing.',
    author: 'Lena M.',
    votes: 19,
    status: 'open',
  },
  {
    id: 'i5',
    title: 'Custom sender domain per agent',
    body: 'Use a different reply-to address for each AI agent.',
    author: 'Ryan M.',
    votes: 14,
    status: 'shipped',
  },
];

export type Update = {
  id: string;
  date: string;
  tag: string;
  title: string;
  body: string;
  art: 'offline' | 'telegram' | 'playground';
  reactions: [number, number, number, number];
};
export const UPDATES: Update[] = [
  {
    id: 'u1',
    date: 'Nov 24',
    tag: 'new feature',
    title: 'Offline mode for mobile apps',
    body: 'Chat now keeps working with no signal. Messages are saved on the device, common questions are answered locally, and everything syncs when you are back online.',
    art: 'offline',
    reactions: [12, 8, 9, 5],
  },
  {
    id: 'u2',
    date: 'Nov 18',
    tag: 'new feature',
    title: 'Telegram support is live',
    body: 'Connect a Telegram bot in minutes and answer customers from the same inbox, with the same AI agents.',
    art: 'telegram',
    reactions: [9, 6, 4, 2],
  },
  {
    id: 'u3',
    date: 'Nov 10',
    tag: 'improvement',
    title: 'Test agents safely in the playground',
    body: 'Try tone, response time and tools on a sample chat before you publish. Nothing in the playground creates real tickets.',
    art: 'playground',
    reactions: [7, 3, 5, 1],
  },
];

export const REACTIONS = ['👍', '🎉', '❤️', '🔥'] as const;

export function reply(input: string): string {
  const t = input.toLowerCase();
  if (/human|person|agent|someone|teammate/.test(t))
    return 'Of course. I am passing this to a teammate, and they will see a summary of our chat.';
  if (/refund|payment|charge|invoice|billing/.test(t))
    return 'I can help with that. Could you share your order or invoice number so I can look it up?';
  if (/price|pricing|cost|plan/.test(t))
    return 'Pricing is coming soon. Create an account and you will be first to know.';
  if (/whatsapp|telegram|channel|email|sms|instagram|messenger/.test(t))
    return 'autchat connects WhatsApp, Telegram, Messenger, Instagram, SMS and email to one inbox, so every channel is answered by the same AI agents and team.';
  if (/api|webhook|sdk|developer/.test(t))
    return 'We have a REST API, signed webhooks and SDKs for web, React Native, iOS and Android. The Developers menu has everything.';
  if (/offline|mobile|app/.test(t))
    return 'Our mobile SDK works offline. Messages are saved on the device and an on-device model answers common questions, then it all syncs when you reconnect.';
  return 'Thanks for your message! I can help with channels, AI agents, tickets and the API. What would you like to know?';
}
