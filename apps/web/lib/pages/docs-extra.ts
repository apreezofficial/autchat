import type { DocPage } from './docs';

const BASE = 'https://api.autchat.com/v1';

/** Fuller versions of the thinner pages. These override entries of the same key in docs.ts. */
export const extraDocs: Record<string, DocPage> = {
  'developers/documentation': {
    title: 'Documentation',
    layout: 'doc',
    intro:
      'Everything you need to add autchat to your product, connect your own systems and automate your workflow. The REST API and webhooks are free on every account.',
    blocks: [
      { t: 'h2', text: 'Start here' },
      {
        t: 'cards',
        items: [
          {
            title: 'Quickstart',
            body: 'Install the widget and receive your first webhook in about ten minutes.',
            href: '/developers/quickstarts',
          },
          {
            title: 'Sample apps',
            body: 'Small working projects you can copy.',
            href: '/developers/sample-apps',
          },
          {
            title: 'Sandbox',
            body: 'Test keys and fake traffic, no cost and no real customers.',
            href: '/developers/sandbox',
          },
        ],
      },
      { t: 'h2', text: 'Build' },
      {
        t: 'cards',
        items: [
          {
            title: 'API reference',
            body: 'Base URL, conventions, pagination and the main endpoints.',
            href: '/developers/api-reference',
          },
          {
            title: 'Authentication',
            body: 'Keys, user tokens, and verifying your signed-in users.',
            href: '/developers/authentication',
          },
          {
            title: 'Webhooks',
            body: 'Signed events sent to your server, with retries.',
            href: '/developers/webhooks',
          },
          {
            title: 'Custom tools',
            body: 'Let AI agents call your own endpoints, like order lookup.',
            href: '/developers/custom-tools',
          },
          {
            title: 'Realtime',
            body: 'Live events over a WebSocket for custom inboxes.',
            href: '/developers/realtime',
          },
          {
            title: 'SDKs',
            body: 'Web, React, React Native, iOS and Android.',
            href: '/developers/sdks',
          },
        ],
      },
      { t: 'h2', text: 'Operate' },
      {
        t: 'ul',
        items: [
          'Check [system status](/developers/status) before debugging an outage.',
          'Read the [rate limits](/developers/rate-limits) so retries behave.',
          'Follow the [changelog](/developers/changelog) for breaking changes. We announce them at least 90 days ahead.',
        ],
      },
      { t: 'h2', text: 'Conventions' },
      {
        t: 'table',
        head: ['Topic', 'Rule'],
        rows: [
          ['Format', 'JSON over HTTPS, UTF-8'],
          ['IDs', 'Prefixed strings such as `conv_`, `msg_`, `tkt_`'],
          ['Timestamps', 'ISO 8601 in UTC'],
          ['Errors', 'One envelope: `{ error: { code, message, request_id } }`'],
          ['Versioning', 'In the path: `/v1`'],
        ],
      },
    ],
  },
  'developers/realtime': {
    title: 'Realtime',
    layout: 'doc',
    intro:
      'Open one WebSocket and receive conversation events the moment they happen. Use it to build a custom inbox or a live wallboard.',
    blocks: [
      { t: 'h2', text: 'Connect' },
      {
        t: 'code',
        tabs: [
          {
            label: 'Node',
            code: `import WebSocket from 'ws';\n\nconst ws = new WebSocket('wss://api.autchat.com/v1/realtime', {\n  headers: { Authorization: 'Bearer ' + process.env.AUTCHAT_SECRET_KEY },\n});\n\nws.on('message', (raw) => {\n  const event = JSON.parse(raw.toString());\n  console.log(event.type, event.data);\n});`,
          },
          {
            label: 'Browser',
            code: `// Use a short-lived token from your server, never a secret key.\nconst ws = new WebSocket('wss://api.autchat.com/v1/realtime?token=' + token);\nws.onmessage = (e) => console.log(JSON.parse(e.data));`,
          },
        ],
      },
      {
        t: 'callout',
        warn: true,
        text: 'Never put a secret key in browser code. Ask your server for a short-lived token instead.',
      },
      { t: 'h2', text: 'Events' },
      {
        t: 'table',
        head: ['Event', 'When'],
        rows: [
          ['message.created', 'A visitor, agent or AI sends a message'],
          ['conversation.updated', 'Status, assignee or labels change'],
          ['typing', 'Someone starts or stops typing'],
          ['presence', 'A teammate goes online or offline'],
        ],
      },
      { t: 'h2', text: 'Staying connected' },
      {
        t: 'ul',
        items: [
          'We send a `ping` every 25 seconds. Reply with `pong` or the connection closes.',
          'On disconnect, reconnect with exponential backoff and pass `?since=<last_event_id>` to replay what you missed.',
          'Events are at-least-once. Use `event_id` to ignore duplicates.',
        ],
      },
    ],
  },
  'developers/sdks': {
    title: 'SDKs',
    layout: 'doc',
    intro:
      'Drop-in libraries for every place your customers chat. Each one handles sessions, retries and offline queueing for you.',
    blocks: [
      {
        t: 'table',
        head: ['Platform', 'Package', 'Offline mode'],
        rows: [
          ['Web (script tag)', '`widget.js`', 'Queues messages in the browser'],
          ['React', '`@autchat/react`', 'Queues messages in the browser'],
          ['React Native', '`@autchat/react-native`', 'Stored on device and sent on reconnect'],
          ['iOS (Swift)', '`Autchat`', 'Stored on device and sent on reconnect'],
          ['Android (Kotlin)', '`com.autchat:sdk`', 'Stored on device and sent on reconnect'],
        ],
      },
      { t: 'h2', text: 'Install the web widget' },
      {
        t: 'code',
        tabs: [
          {
            label: 'HTML',
            code: `<script src="https://cdn.autchat.com/widget.js" data-key="pk_live_…" async></script>`,
          },
          {
            label: 'React',
            code: `import { useEffect } from 'react';\n\nexport function Chat() {\n  useEffect(() => { window.ChatWidget?.init({ publicKey: 'pk_live_…' }); }, []);\n  return null;\n}`,
          },
        ],
      },
      { t: 'h2', text: 'Identify a signed-in user' },
      {
        t: 'p',
        text: 'Send your own user id and a signed token from your server so conversations follow the person across devices. See [Authentication](/developers/authentication).',
      },
      {
        t: 'callout',
        text: 'The SDK packages are being published as the backend lands. The widget script above is the supported install today.',
      },
    ],
  },
  'developers/sample-apps': {
    title: 'Sample apps',
    layout: 'doc',
    intro: 'Small projects that show one idea each. Copy what you need.',
    blocks: [
      {
        t: 'cards',
        items: [
          { title: 'Widget in a static site', body: 'One HTML file and the script tag.' },
          {
            title: 'Next.js with signed users',
            body: 'Generate a user token on the server and pass it to the widget.',
          },
          { title: 'Webhook receiver', body: 'Verify the signature and log every event.' },
          {
            title: 'Order lookup tool',
            body: 'A custom tool that lets the AI agent answer “where is my order”.',
          },
          { title: 'React Native with offline', body: 'Chat that keeps working in a tunnel.' },
          { title: 'Live wallboard', body: 'Show open conversations over the realtime socket.' },
        ],
      },
      { t: 'callout', text: 'Sample repositories will be linked here when they are published.' },
    ],
  },
  'developers/changelog': {
    title: 'Changelog',
    layout: 'doc',
    intro: 'What changed, newest first. Breaking changes are announced at least 90 days ahead.',
    blocks: [
      { t: 'h2', text: 'Unreleased' },
      {
        t: 'ul',
        items: [
          'Free platform with unlimited AI agents and seats. Paid add-ons are live agents and premium features.',
          'Installable app and push notifications for the dashboard.',
          'Web push device registration at `POST /me/devices`.',
        ],
      },
      { t: 'p', text: 'Dated release notes start with the first public release.' },
    ],
  },
  'developers/sandbox': {
    title: 'Sandbox',
    layout: 'doc',
    intro: 'A safe place to build. Nothing here reaches real customers or costs anything.',
    blocks: [
      { t: 'h2', text: 'What is different' },
      {
        t: 'table',
        head: ['', 'Sandbox', 'Live'],
        rows: [
          ['Keys', '`pk_test_…`, `sk_test_…`', '`pk_live_…`, `sk_live_…`'],
          ['Channel traffic', 'Simulated', 'Real'],
          ['Emails and tickets', 'Stay in the sandbox', 'Delivered'],
          ['AI replies', 'Real model, sample knowledge', 'Your knowledge'],
          ['Cost', 'Free', 'Free platform, paid add-ons only'],
        ],
      },
      { t: 'h2', text: 'Try it' },
      {
        t: 'code',
        tabs: [
          {
            label: 'curl',
            code: `curl ${BASE}/conversations \\\n  -H "Authorization: Bearer sk_test_…"`,
          },
        ],
      },
      {
        t: 'p',
        text: 'Use the `/dev/api-log` page in the dashboard to see every request your own app makes while you build.',
      },
    ],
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
      { t: 'h2', text: 'When you hit a limit' },
      {
        t: 'p',
        text: 'You get a `429` with `Retry-After` in seconds and `X-RateLimit-Remaining` on every response. Back off, then retry.',
      },
      {
        t: 'code',
        tabs: [
          {
            label: 'Node',
            code: `async function call(url, init, tries = 5) {\n  const res = await fetch(url, init);\n  if (res.status !== 429 || tries === 0) return res;\n  const wait = Number(res.headers.get('retry-after') ?? 1) * 1000;\n  await new Promise((r) => setTimeout(r, wait));\n  return call(url, init, tries - 1);\n}`,
          },
        ],
      },
      {
        t: 'callout',
        text: 'Need more? Tell support what you are building and we will raise the limit.',
      },
    ],
  },
  'developers/custom-tools': {
    title: 'Custom tools',
    layout: 'doc',
    intro:
      'Give an AI agent the ability to do things in your systems, like look up an order or start a refund.',
    blocks: [
      { t: 'h2', text: 'How it works' },
      {
        t: 'ol',
        items: [
          'You register a tool with a name, a description and a JSON schema for its inputs.',
          'When a customer asks something the tool can answer, the agent calls your endpoint.',
          'Your endpoint returns JSON. The agent turns it into a plain reply.',
          'Sensitive tools can require a person to approve before they run.',
        ],
      },
      { t: 'h2', text: 'Register a tool' },
      {
        t: 'code',
        tabs: [
          {
            label: 'curl',
            code: `curl -X POST ${BASE}/tools \\\n  -H "Authorization: Bearer $AUTCHAT_SECRET_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "name": "order_status",\n    "description": "Look up an order by its number.",\n    "url": "https://shop.example.com/autchat/order",\n    "input_schema": { "type": "object", "required": ["order_number"],\n      "properties": { "order_number": { "type": "string" } } }\n  }'`,
          },
        ],
      },
      { t: 'h2', text: 'Your endpoint' },
      {
        t: 'code',
        tabs: [
          {
            label: 'Node',
            code: `app.post('/autchat/order', verifySignature, async (req, res) => {\n  const order = await db.orders.find(req.body.order_number);\n  res.json({ status: order.status, eta: order.eta });\n});`,
          },
        ],
        caption: 'Requests are signed the same way as webhooks. Respond within 10 seconds.',
      },
      {
        t: 'callout',
        warn: true,
        text: 'Only expose what the customer is allowed to see. Check the signed user id before returning personal data.',
      },
    ],
  },
  'resources/guides': {
    title: 'Guides',
    layout: 'prose',
    intro: 'Practical, step by step walkthroughs.',
    blocks: [
      {
        t: 'cards',
        items: [
          {
            title: 'Launch support in a day',
            body: 'Install, add knowledge, invite your team, go live.',
            href: '/developers/quickstarts',
          },
          {
            title: 'Write knowledge your AI can use',
            body: 'Short pages with one question each work best.',
            href: '/products/knowledge-base',
          },
          {
            title: 'Decide when AI hands over',
            body: 'Set clear handoff rules for payments and complaints.',
            href: '/products/human-handoff',
          },
          {
            title: 'Connect WhatsApp',
            body: 'Link your number and keep one shared inbox.',
            href: '/products/whatsapp',
          },
          {
            title: 'Support that works offline',
            body: 'Use the mobile SDK so chats survive bad signal.',
            href: '/products/offline-mode',
          },
          {
            title: 'Verify webhooks safely',
            body: 'Check signatures and handle retries.',
            href: '/developers/webhooks',
          },
        ],
      },
    ],
  },
  'resources/help-center': {
    title: 'Help center',
    layout: 'prose',
    intro:
      'Answers to common questions. Cannot find yours? Chat with us from the corner of any page.',
    blocks: [
      { t: 'component', name: 'help' },
      { t: 'h2', text: 'Popular topics' },
      {
        t: 'cards',
        items: [
          {
            title: 'Getting started',
            body: 'Create a workspace and install the widget.',
            href: '/developers/quickstarts',
          },
          {
            title: 'Billing',
            body: 'The platform is free. Learn what extras cost.',
            href: '/pricing',
          },
          { title: 'Security', body: 'How we protect your data.', href: '/company/security' },
          {
            title: 'Contact support',
            body: 'Talk to a person.',
            href: '/resources/contact-support',
          },
        ],
      },
    ],
  },
  'resources/blog': {
    title: 'Blog',
    layout: 'prose',
    intro: 'Notes on support, AI and building autchat.',
    blocks: [
      {
        t: 'p',
        text: 'We will publish here once there is something worth reading. No filler posts.',
      },
      {
        t: 'cards',
        items: [
          {
            title: 'Coming first',
            body: 'Why we made the platform free and charge only for extras.',
          },
          { title: 'Coming next', body: 'How offline mode keeps chats alive on bad networks.' },
        ],
      },
    ],
  },
  'resources/case-studies': {
    title: 'Case studies',
    layout: 'prose',
    intro: 'Real stories from teams using autchat.',
    blocks: [
      {
        t: 'p',
        text: 'We are still early and will not invent stories. Real case studies appear here once teams are live and happy to be named.',
      },
      {
        t: 'callout',
        text: 'Want to be one of the first? Tell us about your team on the [contact page](/company/contact).',
      },
    ],
  },
  'resources/community': {
    title: 'Community',
    layout: 'prose',
    intro: 'Ask questions, share setups and suggest what we should build.',
    blocks: [
      {
        t: 'p',
        text: 'A public community space opens with the first release. Until then the fastest way to reach us is support.',
      },
      {
        t: 'ul',
        items: [
          'Suggest features from the feedback tab of the chat widget.',
          'Report problems through [Contact support](/resources/contact-support).',
          'Follow the [changelog](/developers/changelog).',
        ],
      },
    ],
  },
  'company/about': {
    title: 'About autchat',
    layout: 'prose',
    intro:
      'We build live chat and AI support that small teams can afford, because the platform is free.',
    blocks: [
      { t: 'h2', text: 'What we believe' },
      {
        t: 'ul',
        items: [
          'Fast replies matter more than clever ones.',
          'AI should be honest about what it knows and hand over to a person when it should.',
          'Pay for extras you use, not for the right to start.',
          'Support should keep working on a bad connection.',
        ],
      },
      { t: 'h2', text: 'What we make' },
      {
        t: 'p',
        text: 'A chat widget, an inbox for your team, AI agents you can tune, tickets, channels like WhatsApp and Telegram, webhooks and an API.',
      },
    ],
  },
  'company/careers': {
    title: 'Careers',
    layout: 'prose',
    intro: 'We are a small team. We hire slowly and carefully.',
    blocks: [
      {
        t: 'p',
        text: 'There are no open roles right now. If you build great software or care deeply about support, tell us who you are.',
      },
      { t: 'component', name: 'contact' },
    ],
  },
};
