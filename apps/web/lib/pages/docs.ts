import { extraDocs } from './docs-extra';
export type Block =
  | { t: 'h2'; text: string }
  | { t: 'h3'; text: string }
  | { t: 'p'; text: string }
  | { t: 'ul' | 'ol'; items: string[] }
  | { t: 'code'; tabs: { label: string; code: string }[]; caption?: string }
  | { t: 'table'; head: string[]; rows: string[][] }
  | { t: 'callout'; text: string; warn?: boolean }
  | { t: 'cards'; items: { title: string; body: string; href?: string }[] }
  | { t: 'component'; name: 'contact' | 'status' | 'help' | 'guides' };

export type DocPage = { title: string; intro: string; layout: 'doc' | 'prose'; blocks: Block[] };

const BASE = 'https://autchat.apcodesphere.xyz/v1/api';
const draft = {
  t: 'callout',
  warn: true,
  text: 'This page is a draft and has not been reviewed by a lawyer. It will be replaced before launch.',
} as const;

const baseDocs: Record<string, DocPage> = {
  /* ---------------- developers ---------------- */
  'developers/documentation': {
    title: 'Documentation',
    layout: 'doc',
    intro:
      'Everything you need to add autchat to your product, connect your own systems and automate your workflow.',
    blocks: [
      {
        t: 'cards',
        items: [
          {
            title: 'Quickstart',
            body: 'Install the widget and receive your first webhook in about ten minutes.',
            href: '/developers/quickstarts',
          },
          {
            title: 'API reference',
            body: 'Base URL, conventions and the main endpoints.',
            href: '/developers/api-reference',
          },
          {
            title: 'Authentication',
            body: 'Keys, tokens and verifying your users.',
            href: '/developers/authentication',
          },
          {
            title: 'Webhooks',
            body: 'Signed events sent to your server.',
            href: '/developers/webhooks',
          },
          {
            title: 'Custom tools',
            body: 'Let AI agents call your own endpoints.',
            href: '/developers/custom-tools',
          },
          {
            title: 'Realtime',
            body: 'Live events over a WebSocket.',
            href: '/developers/realtime',
          },
        ],
      },
      { t: 'callout', text: 'The REST API and webhooks are free to use on every account.' },
    ],
  },
  'developers/quickstarts': {
    title: 'Quickstart',
    layout: 'doc',
    intro: 'From nothing to a working chat widget and your first webhook.',
    blocks: [
      { t: 'h2', text: '1. Get your public key' },
      {
        t: 'p',
        text: 'In your dashboard open API keys. Your public key starts with `pk_` and is safe to put in a web page or mobile app.',
      },
      { t: 'h2', text: '2. Open a visitor conversation' },
      {
        t: 'code',
        tabs: [
          {
            label: 'curl',
            code: `curl -X POST ${BASE}/widget/conversations \\\n  -H "X-Public-Key: $AUTCHAT_WIDGET_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{}'`,
          },
        ],
      },
      {
        t: 'p',
        text: 'Send messages to `/widget/conversations/{id}/messages` with the same public key, the returned visitor token as a bearer credential, and a JSON body containing `text` and `client_msg_id`. Keep the visitor token private.',
      },
      { t: 'h2', text: '3. Receive a webhook' },
      {
        t: 'p',
        text: 'Add an endpoint under Webhooks in your dashboard and subscribe to `ticket.created`. Verify the signature before you trust a request.',
      },
      {
        t: 'callout',
        text: 'Use the sandbox and test keys while you build. Nothing you do there reaches real customers.',
      },
    ],
  },
  'developers/api-reference': {
    title: 'API reference',
    layout: 'doc',
    intro: 'A REST API with JSON in and out. Everything the dashboard does, you can do from code.',
    blocks: [
      { t: 'h2', text: 'Conventions' },
      {
        t: 'ul',
        items: [
          `Base URL: \`${BASE}\``,
          'Authenticate with a bearer token or a secret key.',
          'Fields are `snake_case`. Dates are ISO 8601 in UTC.',
          'Lists are cursor-paginated: `{ "data": [], "next_cursor": null, "has_more": false }`.',
          'Use `client_msg_id` in the body to retry a message safely.',
          'Errors look like `{ "error": { "code", "message", "request_id" } }`.',
        ],
      },
      { t: 'h2', text: 'Main endpoints' },
      {
        t: 'table',
        head: ['Method', 'Path', 'What it does'],
        rows: [
          ['GET', '/conversations', 'List conversations, filter by status, channel or agent'],
          ['POST', '/conversations/{id}/messages', 'Send a reply or an internal note'],
          ['POST', '/conversations/{id}/takeover', 'Take over from the AI'],
          ['GET', '/tickets', 'List tickets'],
          ['POST', '/tickets', 'Create a ticket'],
          ['PATCH', '/tickets/{id}', 'Change status, priority or assignee'],
          ['GET', '/contacts', 'Search contacts'],
          ['POST', '/contacts/{id}/merge', 'Merge duplicate contacts'],
          ['GET', '/agents', 'List live agents'],
          ['POST', '/ai-assistants/{id}/publish', 'Publish AI assistant instructions'],
          ['POST', '/knowledge-bases/{id}/sources/url', 'Add a website to crawl'],
          ['GET', '/channels', 'List connected channels'],
          ['POST', '/webhooks', 'Create a webhook endpoint'],
          ['GET', '/analytics/overview', 'Response time, resolution and CSAT'],
        ],
      },
      {
        t: 'callout',
        text: 'The full OpenAPI specification will be published here when the API is generally available.',
      },
    ],
  },
  'developers/authentication': {
    title: 'Authentication',
    layout: 'doc',
    intro: 'Four kinds of credentials, each for one job.',
    blocks: [
      {
        t: 'table',
        head: ['Credential', 'Starts with', 'Use it for'],
        rows: [
          ['Public key', 'pk_', 'The web widget and mobile SDK. Safe in client code.'],
          ['Secret key', 'sk_', 'Read conversations, tickets and contacts from your server.'],
          [
            'Widget session token',
            '(visitor token)',
            'Issued to a visitor’s browser from the public key.',
          ],
          ['User access token', '(session token)', 'Authenticated workspace operations.'],
        ],
      },
      {
        t: 'callout',
        warn: true,
        text: 'Never put a secret key (`sk_`) in a web page, mobile app or public repository. Rotate it from the dashboard if it leaks.',
      },
    ],
  },
  'developers/webhooks': {
    title: 'Webhooks',
    layout: 'doc',
    intro: 'Get a signed HTTP request whenever something happens in your workspace.',
    blocks: [
      { t: 'h2', text: 'Events' },
      {
        t: 'table',
        head: ['Event', 'Sent when'],
        rows: [
          ['conversation.created', 'A new conversation starts'],
          ['conversation.resolved', 'A conversation is resolved'],
          ['message.created', 'Any message is added'],
          ['handoff.requested', 'A chat is handed to a person'],
          ['ticket.created', 'A ticket is created'],
          ['ticket.updated', 'A ticket changes'],
          ['channel.error', 'A channel connection fails'],
        ],
      },
      { t: 'h2', text: 'Payload' },
      {
        t: 'code',
        tabs: [
          {
            label: 'JSON',
            code: '{\n  "event_id": "evt_123",\n  "type": "ticket.created",\n  "created_at": "2026-11-27T10:00:00Z",\n  "channel": "telegram",\n  "data": { "ticket": { "id": "tkt_9", "subject": "Refund request", "priority": "high" } }\n}',
          },
        ],
        caption: 'Header: X-Signature: t=1732701600,v1=<hex>',
      },
      { t: 'h2', text: 'Verify the signature' },
      {
        t: 'p',
        text: 'Compute an HMAC SHA-256 of the timestamp, a dot and the raw request body with your webhook secret. Compare it to `v1` in constant time and reject requests older than five minutes.',
      },
      {
        t: 'code',
        tabs: [
          {
            label: 'Node',
            code: "import { createHmac, timingSafeEqual } from 'node:crypto';\n\nexport function matches(secret, timestamp, rawBody, hex) {\n  if (!/^[a-f0-9]{64}$/i.test(hex)) return false;\n  const expected = createHmac('sha256', secret).update(timestamp + '.').update(rawBody).digest();\n  return timingSafeEqual(expected, Buffer.from(hex, 'hex'));\n}",
          },
          {
            label: 'Python',
            code: 'import hashlib, hmac\n\ndef matches(secret: bytes, timestamp: str, raw_body: bytes, hex_digest: str) -> bool:\n    signed = timestamp.encode("ascii") + b"." + raw_body\n    expected = hmac.new(secret, signed, hashlib.sha256).hexdigest()\n    return hmac.compare_digest(expected, hex_digest)',
          },
          {
            label: 'PHP',
            code: '<?php\nfunction matches(string $secret, string $timestamp, string $rawBody, string $hex): bool {\n    $expected = hash_hmac("sha256", $timestamp . "." . $rawBody, $secret);\n    return hash_equals($expected, $hex);\n}',
          },
        ],
      },
      { t: 'h2', text: 'Delivery' },
      {
        t: 'ul',
        items: [
          'Answer with any 2xx status within 10 seconds.',
          'Failures retry after 1 minute, 5 minutes, 30 minutes, 2 hours and 12 hours.',
          'Delivery is at least once, so deduplicate on `event_id`.',
          'See every attempt, and resend one, from the Webhooks page.',
        ],
      },
    ],
  },
  'developers/sdks': {
    title: 'SDKs',
    layout: 'doc',
    intro: 'Libraries for the web, mobile apps and your server.',
    blocks: [
      {
        t: 'callout',
        text: 'The SDKs are in development. The names below are what you will install. Until then, use the script snippet and the REST API.',
      },
      {
        t: 'cards',
        items: [
          { title: 'Web', body: 'npm i @autchat/web' },
          { title: 'React Native', body: 'npm i @autchat/react-native' },
          { title: 'iOS', body: 'Swift Package Manager' },
          { title: 'Android', body: 'Maven' },
          { title: 'Server', body: 'Node, Python and PHP clients with webhook helpers' },
        ],
      },
    ],
  },
  'developers/sample-apps': {
    title: 'Sample apps',
    layout: 'doc',
    intro: 'Small working projects you can copy.',
    blocks: [
      {
        t: 'callout',
        text: 'Sample apps are on the way. They will each run with test keys from the sandbox.',
      },
      {
        t: 'ul',
        items: [
          'A website with the widget and signed-in users',
          'A React Native app with push and offline mode',
          'A server that receives and verifies webhooks',
          'A custom tool that looks up orders',
        ],
      },
    ],
  },
  'developers/changelog': {
    title: 'Changelog',
    layout: 'doc',
    intro: 'What changed, and when.',
    blocks: [
      { t: 'h2', text: 'Early access' },
      { t: 'p', text: 'autchat is in early access. Available today:' },
      {
        t: 'ul',
        items: [
          'Web widget with your brand color, greeting and position',
          'Channels: WhatsApp, Telegram, Messenger, Instagram, SMS and email',
          'Team inbox, tickets and contacts',
          'AI agents with knowledge, tools and handoff',
          'Webhooks and the REST API',
          'Installable app with notifications',
        ],
      },
      {
        t: 'callout',
        text: 'Release notes will be listed here, newest first, once we start shipping weekly.',
      },
    ],
  },
  'developers/status': {
    title: 'System status',
    layout: 'doc',
    intro: 'Live health of the API, widget, channels and AI agents.',
    blocks: [{ t: 'component', name: 'status' }],
  },
  'developers/rate-limits': {
    title: 'Rate limits',
    layout: 'doc',
    intro: 'Limits keep the platform fast for everyone. These are the defaults.',
    blocks: [
      {
        t: 'table',
        head: ['What', 'Default limit'],
        rows: [
          ['Sign-in requests', '10 per minute per IP'],
          ['Widget sessions', '30 per minute per IP'],
          ['Messages from one visitor', '30 per minute'],
          ['Dashboard API', '600 per minute per workspace'],
          ['Webhook timeout', '10 seconds'],
          ['Custom tool timeout', '10 seconds'],
          ['Attachment size', '25 MB'],
        ],
      },
      {
        t: 'p',
        text: 'When you exceed a limit you get a `429` response with a `Retry-After` header. Back off and retry.',
      },
    ],
  },
  'developers/sandbox': {
    title: 'Sandbox',
    layout: 'doc',
    intro: 'A safe place to build. Nothing here reaches real customers or costs anything.',
    blocks: [
      {
        t: 'ul',
        items: [
          'Use test keys that start with `pk_test_` and `sk_test_`.',
          'No real channel traffic is sent.',
          'Tickets and emails created in the sandbox stay in the sandbox.',
          'Switch to live keys when you are ready.',
        ],
      },
    ],
  },

  /* ---------------- resources ---------------- */
  'resources/blog': {
    title: 'Blog',
    layout: 'prose',
    intro: 'Product news and practical support advice.',
    blocks: [
      {
        t: 'callout',
        text: 'Our first posts are on the way. In the meantime, the guides and templates have the practical material.',
      },
      {
        t: 'cards',
        items: [
          {
            title: 'Guides',
            body: 'Step by step help for common setups.',
            href: '/resources/guides',
          },
          { title: 'Templates', body: 'Agent prompts you can copy.', href: '/resources/templates' },
        ],
      },
    ],
  },
  'resources/guides': {
    title: 'Guides',
    layout: 'prose',
    intro: 'Step by step help for the most common setups.',
    blocks: [{ t: 'component', name: 'guides' }],
  },
  'resources/case-studies': {
    title: 'Case studies',
    layout: 'prose',
    intro: 'How teams use autchat.',
    blocks: [
      {
        t: 'callout',
        text: 'We are collecting our first customer stories and will not publish anything we cannot back up. If you would like to be one, we would love to hear from you.',
      },
      {
        t: 'cards',
        items: [
          {
            title: 'Share your story',
            body: 'Tell us how you use autchat.',
            href: '/company/contact',
          },
        ],
      },
    ],
  },
  'resources/templates': {
    title: 'Templates',
    layout: 'prose',
    intro: 'Starting points for your AI agents. Copy one into the agent builder and adjust it.',
    blocks: [
      { t: 'h2', text: 'Refund agent' },
      {
        t: 'code',
        tabs: [
          {
            label: 'Prompt',
            code: 'You are Payment Support for {company}. Be empathetic and concise.\nOnly use the Billing docs knowledge base.\nNever share full card numbers or internal pricing.\nIf the customer mentions fraud or a chargeback, hand off to a teammate.\nWhen a refund is requested, look up the order and create a ticket.',
          },
        ],
      },
      { t: 'h2', text: 'Order status agent' },
      {
        t: 'code',
        tabs: [
          {
            label: 'Prompt',
            code: 'You are Order Support for {company}. Be friendly and brief.\nAsk for the order number if you do not have it.\nUse the get_order_status tool and answer in one or two sentences.\nIf the order is late, create a ticket and say when the customer will hear back.',
          },
        ],
      },
      { t: 'h2', text: 'Lead qualifier' },
      {
        t: 'code',
        tabs: [
          {
            label: 'Prompt',
            code: 'You are Sales for {company}. Be warm and clear.\nAnswer product and plan questions from the Product FAQ.\nAsk for team size and use case, one question at a time.\nWhen you have both, offer a call and hand off to a teammate.',
          },
        ],
      },
    ],
  },
  'resources/help-center': {
    title: 'Help center',
    layout: 'prose',
    intro: 'Answers to common questions.',
    blocks: [{ t: 'component', name: 'help' }],
  },
  'resources/contact-support': {
    title: 'Contact support',
    layout: 'prose',
    intro: 'Talk to a real person. We read every message.',
    blocks: [{ t: 'component', name: 'contact' }],
  },
  'resources/community': {
    title: 'Community',
    layout: 'prose',
    intro: 'Ask questions and share ideas.',
    blocks: [
      {
        t: 'p',
        text: 'The fastest way to suggest a feature is the Ideas tab in the help widget on this site. Upvote what you want most, and tell us what is missing.',
      },
      {
        t: 'cards',
        items: [
          { title: 'Suggest an idea', body: 'Open the widget and choose Ideas.' },
          {
            title: 'Get help',
            body: 'Ask in the widget or contact support.',
            href: '/resources/contact-support',
          },
        ],
      },
    ],
  },

  /* ---------------- company ---------------- */
  'company/about': {
    title: 'About autchat',
    layout: 'prose',
    intro:
      'We are building the support tool we wanted: free to start, honest about what AI can do, and kind to the people behind the inbox.',
    blocks: [
      { t: 'h2', text: 'What we believe' },
      {
        t: 'ul',
        items: [
          'Support should be free to start, and you should only pay for what you outgrow.',
          'AI should answer from your knowledge, show its sources, and hand over when unsure.',
          'Every channel your customers use belongs in one inbox.',
          'Mobile apps deserve chat that works offline.',
        ],
      },
    ],
  },
  'company/careers': {
    title: 'Careers',
    layout: 'prose',
    intro: 'We are not hiring for specific roles right now.',
    blocks: [
      {
        t: 'p',
        text: 'If you would like to work on customer support software, send us a short note about what you have built. We keep every introduction on file.',
      },
      {
        t: 'cards',
        items: [
          {
            title: 'Introduce yourself',
            body: 'Tell us what you would like to build.',
            href: '/company/contact',
          },
        ],
      },
    ],
  },
  'company/contact': {
    title: 'Contact us',
    layout: 'prose',
    intro: 'Questions about pricing, security or your rollout? Write to us.',
    blocks: [{ t: 'component', name: 'contact' }],
  },
  'company/security': {
    title: 'Security',
    layout: 'prose',
    intro: 'How we protect your workspace and your customers’ conversations.',
    blocks: [
      {
        t: 'ul',
        items: [
          'Sign-in with emailed codes, Google or GitHub. No passwords to leak.',
          'Two-step verification with authenticator apps and passkeys, and the option to require it for everyone.',
          'Roles enforced on the server on every request.',
          'Webhooks signed with HMAC SHA-256 and a timestamp to stop replays.',
          'API secrets and channel credentials encrypted at rest. Secret keys are shown once.',
          'Public keys restricted to the domains you allow.',
          'Every query scoped to your workspace.',
          'Audit logs for sensitive actions, and retention you control.',
          'Files scanned before they reach your team.',
        ],
      },
      {
        t: 'callout',
        text: 'To report a vulnerability, write to us through the contact page and mark it security.',
      },
    ],
  },
  'company/terms': {
    title: 'Terms of service',
    layout: 'prose',
    intro: 'The rules for using autchat.',
    blocks: [
      draft,
      { t: 'h2', text: 'Using the service' },
      {
        t: 'p',
        text: 'You may use autchat to talk to your own customers. You are responsible for the content you send, for having the right to contact the people you message, and for following the rules of each channel you connect, including WhatsApp, Meta and SMS providers.',
      },
      { t: 'h2', text: 'Your account' },
      {
        t: 'p',
        text: 'Keep your sign-in methods and API keys secure. Tell us promptly if you think they have been compromised.',
      },
      { t: 'h2', text: 'Free and paid features' },
      {
        t: 'p',
        text: 'The core service is free. Live agents and premium features are paid add-ons. You can add or remove them at any time.',
      },
      { t: 'h2', text: 'Acceptable use' },
      { t: 'p', text: 'Do not use autchat to send spam, to harass anyone, or to break the law.' },
    ],
  },
  'company/privacy': {
    title: 'Privacy policy',
    layout: 'prose',
    intro: 'What we collect, why, and the choices you have.',
    blocks: [
      draft,
      { t: 'h2', text: 'What we collect' },
      {
        t: 'p',
        text: 'Account details (name, email), the conversations and files your customers send through your workspace, and basic usage and device information needed to run the service.',
      },
      { t: 'h2', text: 'How we use it' },
      {
        t: 'p',
        text: 'To run the service, to answer customers on your behalf, to keep the platform secure, and to improve it. AI replies are produced from the knowledge sources you provide.',
      },
      { t: 'h2', text: 'Your choices' },
      {
        t: 'ul',
        items: [
          'Choose how long conversations are kept.',
          'Export or delete a contact on request.',
          'Turn notifications on or off at any time.',
        ],
      },
      { t: 'h2', text: 'Cookies' },
      {
        t: 'p',
        text: 'We use necessary cookies to keep you signed in. You can manage optional cookies from the footer.',
      },
    ],
  },
};

export const docs: Record<string, DocPage> = { ...baseDocs, ...extraDocs };
