import type { IconName, VisualSpec } from '@/components/marketing/blocks';

export type ProductContent = {
  headline: string;
  sub: string;
  visual: VisualSpec;
  features: [IconName, string, string][];
  steps: [string, string][];
  faq: [string, string][];
};

export const products: Record<string, ProductContent> = {
  'ai-agents': {
    headline: 'AI agents that answer like your best teammate',
    sub: 'Create agents for support, payments and sales. Give each one its own tone, speed, knowledge and permissions.',
    visual: {
      kind: 'chat',
      title: 'Payment Support agent',
      messages: [
        { from: 'you', text: 'Where is my refund?' },
        {
          from: 'ai',
          tag: 'AI agent · Payment Support',
          text: 'I’m sorry for the trouble. I found your order #8812. It was paid on 24 November and the refund is on its way.',
        },
        { from: 'sys', text: 'Ticket #1043 created and linked to this chat' },
      ],
    },
    features: [
      [
        'sparkle',
        'A personality you choose',
        'Pick a tone from friendly to formal, and a response time from instant to human-like.',
      ],
      [
        'book',
        'Answers from your knowledge',
        'Agents only use the sources you allow, point to where an answer came from, and say when they do not know.',
      ],
      [
        'code',
        'Safe actions',
        'Let an agent look up an order or open a ticket through tools you approve. It cannot do anything you did not allow.',
      ],
      [
        'shield',
        'Clean handover',
        'When the customer asks, or the agent is unsure, a teammate takes over with a summary of the chat.',
      ],
      [
        'sliders',
        'Test before you publish',
        'Try any agent in the playground. Nothing there creates real tickets or sends real emails.',
      ],
      [
        'chat',
        'Many agents, one inbox',
        'Run separate agents for support, payments and sales, each with its own knowledge.',
      ],
    ],
    steps: [
      ['Create an agent', 'Pick a type, a tone and how quickly it replies.'],
      ['Give it knowledge', 'Add your website, files or FAQs, and choose what it may use.'],
      ['Test and publish', 'Try it in the playground, then turn it on for your channels.'],
    ],
    faq: [
      ['How many agents are free?', 'One AI agent is free. Extra agents are an optional add-on.'],
      [
        'Will it make things up?',
        'Agents answer only from sources you allow. If nothing matches, they hand the chat to a teammate and record the gap so you can fix it.',
      ],
      [
        'Can I see what an agent did?',
        'Yes. Each reply shows the sources it used and any tool it called.',
      ],
    ],
  },
  'smart-routing': {
    headline: 'Send every chat to the right place',
    sub: 'A triage agent reads the first message and routes it to the right AI agent or teammate, using rules you control.',
    visual: {
      kind: 'flow',
      title: 'Routing a new chat',
      nodes: [
        'Visitor writes: “I was charged twice”',
        'Triage agent detects: payments',
        'Routed to Payment Support agent',
        'Priority set to high',
      ],
      note: 'Rules can also route by page, keyword or channel.',
    },
    features: [
      [
        'sliders',
        'Rules you can read',
        'Route by intent, page, channel or keyword. Change a rule and it applies to the next message.',
      ],
      [
        'sparkle',
        'Triage that understands intent',
        'The triage agent classifies the first message so customers do not have to pick a category.',
      ],
      [
        'shield',
        'Safe fallback',
        'If no rule matches, the chat goes to your default agent instead of getting stuck.',
      ],
    ],
    steps: [
      ['Add your agents', 'Create the agents you want to route to.'],
      ['Write a rule', 'For example: payments questions go to Payment Support.'],
      ['Watch it work', 'See the route chosen on every conversation.'],
    ],
    faq: [
      [
        'Can a chat change agent mid-way?',
        'Yes. The new agent receives the full history and a short summary.',
      ],
      ['Can I skip triage?', 'Yes. Map a page or channel straight to an agent.'],
    ],
  },
  'knowledge-base': {
    headline: 'Teach your AI from the content you already have',
    sub: 'Add your website, files and FAQs. Agents answer from them, cite them, and tell you what they could not answer.',
    visual: {
      kind: 'list',
      title: 'Knowledge sources',
      rows: [
        { title: 'acme.com/help', meta: 'Website · crawled weekly', chip: 'Ready', tone: 'good' },
        { title: 'billing-guide.pdf', meta: 'File · billing only', chip: 'Ready', tone: 'good' },
        { title: 'Account FAQ', meta: 'FAQ · 12 entries', chip: 'Indexing', tone: 'warn' },
      ],
    },
    features: [
      [
        'book',
        'Websites, files and FAQs',
        'Paste a URL to crawl, upload documents, or write answers by hand.',
      ],
      [
        'search',
        'Answers with sources',
        'Replies point to the source they came from, so you can check them.',
      ],
      [
        'bulb',
        'Knowledge gaps',
        'See the questions your AI could not answer and add content to close each gap.',
      ],
      ['phone', 'Offline-safe pack', 'Mark sources to include in the mobile offline pack.'],
    ],
    steps: [
      ['Add a source', 'Paste your help center URL or upload a file.'],
      ['Assign it to agents', 'Choose which agents may use it.'],
      ['Test a question', 'See the answer and the source it used.'],
    ],
    faq: [
      [
        'What if nothing matches a question?',
        'The agent does not guess. It hands the chat to a teammate and logs a knowledge gap.',
      ],
      [
        'Can different agents use different sources?',
        'Yes. The payment agent can read billing docs only, for example.',
      ],
    ],
  },
  'custom-tools': {
    headline: 'Let agents act on your own systems',
    sub: 'Register an endpoint, describe its inputs, and your agents can look up orders, check accounts and more.',
    visual: {
      kind: 'code',
      title: 'Register a tool',
      code: '{\n  "name": "get_order_status",\n  "description": "Look up an order by id",\n  "url": "https://acme.com/api/orders/status",\n  "input_schema": {\n    "type": "object",\n    "properties": { "order_id": { "type": "string" } },\n    "required": ["order_id"]\n  }\n}',
    },
    features: [
      [
        'code',
        'Describe it once',
        'A JSON schema tells the agent when and how to call your endpoint.',
      ],
      [
        'shield',
        'Permissioned',
        'A tool only runs for the agents you assign it to, and every call is checked against its schema.',
      ],
      ['sliders', 'Logged', 'See each call, its input, its result and how long it took.'],
    ],
    steps: [
      ['Add a tool', 'Give it a name, a URL and an input schema.'],
      ['Assign it to an agent', 'Choose which agents may call it.'],
      ['Test the call', 'Send a sample input and check the result.'],
    ],
    faq: [
      ['How long can a tool take?', 'Tool calls time out after 10 seconds by default.'],
      [
        'Is it secure?',
        'Calls are signed, validated against your schema, and limited to the agents you choose.',
      ],
    ],
  },
  'human-handoff': {
    headline: 'Hand chats to your team without losing context',
    sub: 'When a customer asks for a person, or the AI is unsure, a teammate takes over and sees a summary of everything so far.',
    visual: {
      kind: 'chat',
      title: 'Handoff',
      messages: [
        { from: 'you', text: 'Can I talk to a person?' },
        { from: 'ai', tag: 'AI agent', text: 'Of course. I’m passing you to a teammate now.' },
        { from: 'sys', text: 'Mia took over · AI summary added' },
        { from: 'human', tag: 'Mia', text: 'Hi, I’m Mia. I have the details from your chat.' },
      ],
    },
    features: [
      [
        'shield',
        'Clear rules',
        'Hand off on request, low confidence, keywords like “refund”, or after a set number of messages.',
      ],
      [
        'file',
        'A summary, not a transcript dump',
        'Teammates see what the customer wants and what was already tried.',
      ],
      [
        'inbox',
        'Hand back anytime',
        'Return the chat to the AI when the tricky part is done, or resolve it yourself.',
      ],
    ],
    steps: [
      ['Set handoff rules', 'Choose when an agent should step aside.'],
      ['A teammate accepts', 'They see the summary and the full thread.'],
      ['Resolve or hand back', 'Close it, or let the AI continue.'],
    ],
    faq: [
      [
        'What if nobody is online?',
        'The chat becomes a ticket and the customer is told when to expect a reply.',
      ],
    ],
  },
  'agent-playground': {
    headline: 'Test an agent before a customer ever sees it',
    sub: 'Change tone, speed, knowledge and tools, then chat with the agent. Nothing in the playground creates real tickets or emails.',
    visual: {
      kind: 'settings',
      title: 'Playground · Payment Support',
      rows: [
        { label: 'Tone', value: 'Empathetic' },
        { label: 'Response time', value: 'Human-like' },
        { label: 'Tool: Look up order', on: true },
        { label: 'Tool: Send email', on: false },
      ],
    },
    features: [
      [
        'sliders',
        'Try every setting',
        'Switch tone and response time and see the difference straight away.',
      ],
      [
        'search',
        'See the reasoning inputs',
        'Check which sources and tools were used for each reply.',
      ],
      [
        'shield',
        'No side effects',
        'Tool calls are simulated, so tickets and emails are never really sent.',
      ],
    ],
    steps: [
      ['Open an agent', 'Pick the agent you are editing.'],
      ['Chat with it', 'Ask the questions customers ask.'],
      ['Publish', 'When it behaves, publish a new version. You can roll back.'],
    ],
    faq: [['Can I roll back?', 'Yes. Every publish is a saved version.']],
  },
  'team-inbox': {
    headline: 'One inbox for every channel',
    sub: 'WhatsApp, Telegram, email, your website and your app land in the same place, answered by AI and your team.',
    visual: {
      kind: 'list',
      title: 'Inbox',
      rows: [
        {
          title: 'Sarah K · Web chat',
          meta: 'I can’t find my order confirmation',
          chip: 'AI handling',
          tone: 'good',
        },
        {
          title: 'James L · WhatsApp',
          meta: 'Do you offer enterprise pricing?',
          chip: 'You',
          tone: undefined,
        },
        {
          title: 'Amir Hassan · Telegram',
          meta: 'Damaged item received',
          chip: 'Waiting',
          tone: 'warn',
        },
      ],
    },
    features: [
      ['inbox', 'Every channel together', 'Switch the reply channel from inside a conversation.'],
      [
        'sparkle',
        'See who is handling it',
        'Each chat shows whether the AI or a teammate has it, and you can take over in one click.',
      ],
      [
        'file',
        'Notes and suggestions',
        'Leave internal notes, and ask the AI for a suggested reply.',
      ],
      [
        'mail',
        'Send documents',
        'Email an invoice or receipt from the conversation, from your own domain.',
      ],
    ],
    steps: [
      ['Connect channels', 'Add the channels your customers use.'],
      ['Reply from one place', 'Answer, add notes, or assign a teammate.'],
      ['Resolve', 'Close the chat and send a satisfaction survey.'],
    ],
    faq: [['How many seats are free?', 'Two seats are free. More seats are an optional add-on.']],
  },
  tickets: {
    headline: 'Turn conversations into tracked work',
    sub: 'Tickets are created automatically from chats, forms and email, with a priority, an owner and a deadline.',
    visual: {
      kind: 'list',
      title: 'Tickets',
      rows: [
        {
          title: '#1039 Double charge on invoice',
          meta: 'Mia · SLA 41m left',
          chip: 'High',
          tone: 'warn',
        },
        { title: '#1038 Order confirmation not received', meta: 'Unassigned', chip: 'Open' },
        { title: '#1036 Webhook signature question', meta: 'Ada', chip: 'Resolved', tone: 'good' },
      ],
    },
    features: [
      [
        'sparkle',
        'Created for you',
        'AI agents summarize a chat into a ticket with a subject, priority and extracted details.',
      ],
      [
        'life',
        'SLA timers',
        'Set targets by priority and see which tickets are about to miss them.',
      ],
      [
        'mail',
        'Customers stay informed',
        'Status changes are sent on the channel the customer used.',
      ],
    ],
    steps: [
      ['A ticket is created', 'From a chat, a form or an email.'],
      ['Assign and prioritize', 'Route it to the right teammate.'],
      ['Resolve', 'The customer is notified, and a reply reopens it.'],
    ],
    faq: [
      [
        'Can tickets be created automatically?',
        'Yes. Agents, keyword rules, long waits and offline forms can all create tickets.',
      ],
    ],
  },
  contacts: {
    headline: 'One profile per person, across every channel',
    sub: 'The same customer on WhatsApp, email and your website becomes one contact with one history.',
    visual: {
      kind: 'list',
      title: 'Contact · Ada Obi',
      rows: [
        { title: 'Web chat', meta: 'ada@acme.com', chip: 'Linked', tone: 'good' },
        { title: 'WhatsApp', meta: '+234 801 234 5678', chip: 'Linked', tone: 'good' },
        { title: 'Telegram', meta: '@ada_o', chip: 'Possible match', tone: 'warn' },
      ],
    },
    features: [
      ['life', 'Merge duplicates', 'Combine two profiles and keep every conversation and ticket.'],
      [
        'file',
        'Custom attributes',
        'Store plan, country or anything else your agents should know.',
      ],
      ['search', 'Search everything', 'Find a person by name, email, phone or tag.'],
    ],
    steps: [
      ['Contacts are created', 'When someone writes, on any channel.'],
      ['Identities are linked', 'By email, phone or your own user id.'],
      ['Merge when needed', 'Combine duplicates in one click.'],
    ],
    faq: [
      ['Can I delete a contact?', 'Yes, including a full privacy export or delete on request.'],
    ],
  },
  collaboration: {
    headline: 'Work on conversations together',
    sub: 'Leave internal notes, mention a teammate and reuse saved replies, all without the customer seeing.',
    visual: {
      kind: 'chat',
      title: 'Internal note',
      messages: [
        { from: 'you', text: 'My invoice shows two charges.' },
        {
          from: 'sys',
          text: 'Internal note · Ada: “Checking with billing, @Mia can you confirm?”',
        },
        { from: 'human', tag: 'Mia', text: 'Confirmed. Refund started. I’ll reply now.' },
      ],
    },
    features: [
      ['file', 'Private notes', 'Notes are visible only to your team.'],
      ['mega', 'Mentions', 'Mention a teammate to bring them into a chat.'],
      ['pen', 'Saved replies', 'Keep answers you give often and insert them in a click.'],
    ],
    steps: [
      ['Open a conversation', 'Switch the composer to “Internal note”.'],
      ['Mention a teammate', 'They are notified.'],
      ['Reply to the customer', 'Switch back to reply when you are ready.'],
    ],
    faq: [['Can customers see notes?', 'Never. Notes are internal.']],
  },
  analytics: {
    headline: 'See what is working, and what is not',
    sub: 'Response time, AI resolution rate, handoffs, satisfaction and the questions your AI could not answer.',
    visual: {
      kind: 'stats',
      title: 'Overview (example data)',
      kpis: [
        { l: 'First response', v: '8s' },
        { l: 'AI resolution', v: '71%' },
        { l: 'Handoffs', v: '19%' },
        { l: 'CSAT', v: '4.6/5' },
      ],
      bars: [
        { l: 'Web chat', pct: 90 },
        { l: 'WhatsApp', pct: 70 },
        { l: 'Telegram', pct: 45 },
        { l: 'Email', pct: 30 },
      ],
    },
    features: [
      [
        'sliders',
        'The numbers that matter',
        'First response time, resolution rate, handoff rate and CSAT.',
      ],
      ['chat', 'By channel and agent', 'Compare channels and see how each agent performs.'],
      ['bulb', 'Knowledge gaps', 'A list of unanswered questions to turn into content.'],
    ],
    steps: [
      ['Collect', 'Data builds up as you chat.'],
      ['Review', 'Open Analytics and pick a range.'],
      ['Improve', 'Fill the knowledge gaps and tune your agents.'],
    ],
    faq: [
      [
        'Is analytics free?',
        'Basic analytics are free. Advanced reports and exports are a premium feature.',
      ],
    ],
  },
  'email-support': {
    headline: 'Email that lives in the same inbox',
    sub: 'Customers email your support address. Replies, documents and tickets all stay in one threaded conversation.',
    visual: {
      kind: 'chat',
      title: 'Email conversation',
      messages: [
        {
          from: 'you',
          tag: 'Email · lena@studio.de',
          text: 'Can I change the colors of the widget?',
        },
        {
          from: 'ai',
          tag: 'AI agent',
          text: 'Yes. In Widget settings you can set the brand color, logo, greeting and position.',
        },
        { from: 'sys', text: 'Sent from support@acme.com with the guide attached' },
      ],
    },
    features: [
      ['mail', 'Your own domain', 'Add a few DNS records and send from your address.'],
      ['file', 'Documents', 'Attach an invoice or receipt from your file library.'],
      ['inbox', 'Threaded', 'Replies are matched to the right conversation automatically.'],
    ],
    steps: [
      ['Add your domain', 'Copy the DNS records we show you.'],
      ['Forward your address', 'Or use the one we give you.'],
      ['Reply from the inbox', 'AI and teammates answer in the same thread.'],
    ],
    faq: [['Can the AI answer email?', 'Yes, using the same agents and knowledge as chat.']],
  },
  'web-widget': {
    headline: 'A chat widget that looks like your brand',
    sub: 'Add one line to your site. Choose your color, greeting and position, and start answering visitors.',
    visual: {
      kind: 'code',
      title: 'Install',
      code: '<script\n  src="https://autchat.apcodesphere.xyz/widget.js"\n  data-key="pk_live_xxxxxxxx"\n  async></script>',
    },
    features: [
      [
        'sliders',
        'Make it yours',
        'Brand color, logo, greeting, position, languages and a pre-chat form.',
      ],
      ['phone', 'Great on phones', 'Full-screen on small screens, with a layout built for touch.'],
      [
        'shield',
        'Safe by design',
        'Only your allowed domains can use your key, and visitor identity can be verified.',
      ],
    ],
    steps: [
      ['Copy the snippet', 'From Widget settings in your dashboard.'],
      ['Paste it before </body>', 'Or use the React, Next.js or React Native option.'],
      ['Check installation', 'We tell you when the widget is detected.'],
    ],
    faq: [
      [
        'Does it slow my site down?',
        'The launcher is small and the rest loads when someone opens the chat.',
      ],
    ],
  },
  whatsapp: {
    headline: 'Answer customers on WhatsApp',
    sub: 'Connect a WhatsApp Business number and handle it from the same inbox, with the 24-hour rule taken care of.',
    visual: {
      kind: 'chat',
      title: 'WhatsApp · James L',
      messages: [
        { from: 'you', text: 'Do you offer enterprise pricing?' },
        { from: 'sys', text: 'The 24-hour reply window has closed. Send an approved template.' },
        {
          from: 'human',
          tag: 'Template',
          text: 'Hi James, we have an update on your enquiry. Reply to continue.',
        },
      ],
    },
    features: [
      [
        'chat',
        'Same inbox, same agents',
        'AI and teammates answer WhatsApp like any other channel.',
      ],
      [
        'life',
        '24-hour window handled',
        'We track the window and require a template when it has closed.',
      ],
      ['file', 'Media', 'Send and receive images, documents and voice notes.'],
    ],
    steps: [
      ['Connect your number', 'Complete the Meta sign-up from Channels.'],
      ['Add templates', 'Submit templates for messages outside the window.'],
      ['Reply', 'Answer from the inbox.'],
    ],
    faq: [
      [
        'Does WhatsApp cost extra?',
        'Meta may charge for conversations. Those charges come from Meta, not from us.',
      ],
    ],
  },
  telegram: {
    headline: 'Connect a Telegram bot in minutes',
    sub: 'Create a bot, paste its token, and your customers can message you on Telegram. Replies come from the same inbox.',
    visual: {
      kind: 'flow',
      title: 'Connect Telegram',
      nodes: [
        'Create a bot with BotFather',
        'Paste the token in Channels',
        'We register the webhook',
        'Send a test message',
      ],
      note: 'No approval process and no reply windows.',
    },
    features: [
      ['link', 'Quick to set up', 'Paste a token and you are connected.'],
      ['chat', 'Buttons and media', 'Use quick replies, images and voice notes.'],
      ['sparkle', 'Your AI agents', 'The same agents answer on Telegram as everywhere else.'],
    ],
    steps: [
      ['Create a bot', 'Message BotFather to create one.'],
      ['Connect it', 'Paste the token under Channels, Telegram.'],
      ['Test', 'Send a message and watch it arrive.'],
    ],
    faq: [
      [
        'Is there a reply window?',
        'No. Telegram has no 24-hour rule, but a user must start the chat with your bot first.',
      ],
    ],
  },
  'mobile-sdk': {
    headline: 'Chat inside your mobile app',
    sub: 'A drop-in chat for iOS, Android and React Native, with push notifications and offline support.',
    visual: {
      kind: 'code',
      title: 'React Native',
      code: "import { Chat } from '@autchat/react-native';\n\nChat.init({ publicKey: 'pk_live_xxxxxxxx' });\nChat.identify({ userId: user.id, signature });\nChat.open();",
    },
    features: [
      ['phone', 'Native feel', 'Safe areas, dark mode, haptics and tablet layouts.'],
      ['mega', 'Push notifications', 'Bring users back when a reply arrives.'],
      [
        'shield',
        'Verified users',
        'Identify signed-in users securely with a signature from your server.',
      ],
    ],
    steps: [
      ['Install the SDK', 'Add it to your app.'],
      ['Initialize with your key', 'Use your public key.'],
      ['Open the chat', 'From a button, a menu or a deep link.'],
    ],
    faq: [['Which platforms are supported?', 'iOS, Android and React Native.']],
  },
  'offline-mode': {
    headline: 'Chat that keeps working with no signal',
    sub: 'Messages are saved on the device, common questions are answered locally, and everything syncs when you are back online.',
    visual: {
      kind: 'chat',
      title: 'Offline',
      messages: [
        { from: 'sys', text: 'You are offline. Messages will send when you reconnect.' },
        { from: 'you', text: 'How long do refunds take?' },
        {
          from: 'ai',
          tag: 'Answered on this device',
          text: 'Refunds are processed within 3 to 5 business days after approval.',
        },
      ],
    },
    features: [
      ['phone', 'Saved on the device', 'Messages wait in an encrypted local outbox.'],
      [
        'sparkle',
        'Local answers',
        'An on-device model answers common questions from a downloaded knowledge pack.',
      ],
      [
        'up',
        'Syncs when back online',
        'Order and duplicates are handled for you, and the cloud AI can follow up if it disagrees.',
      ],
    ],
    steps: [
      ['Mark knowledge as offline-safe', 'Choose what goes in the pack.'],
      ['The app downloads it', 'On Wi-Fi, in the background.'],
      ['Users keep chatting', 'Offline or not.'],
    ],
    faq: [
      ['Is this free?', 'Offline mode is a premium feature.'],
      ['Is local data safe?', 'It is encrypted on the device and wiped when the user logs out.'],
    ],
  },
  roles: {
    headline: 'The right access for everyone',
    sub: 'Owners, admins, agents and viewers each get exactly what they need.',
    visual: {
      kind: 'list',
      title: 'Team',
      rows: [
        { title: 'You', meta: 'Owner · billing and everything', chip: 'Owner' },
        { title: 'Mia K.', meta: 'Admin · everything except billing', chip: 'Admin' },
        {
          title: 'Tunde A.',
          meta: 'Agent · conversations and tickets',
          chip: 'Agent',
          tone: 'good',
        },
        { title: 'Ruth B.', meta: 'Viewer · read only', chip: 'Viewer', tone: 'warn' },
      ],
    },
    features: [
      ['life', 'Four roles', 'Owner, admin, agent and viewer.'],
      [
        'shield',
        'Checked on the server',
        'Permissions are enforced on every request, not just hidden in the interface.',
      ],
      ['mail', 'Invite by email', 'Teammates join with a sign-in link.'],
    ],
    steps: [
      ['Invite a teammate', 'Enter their email and a role.'],
      ['They sign in', 'Using a code or Google or GitHub.'],
      ['Change roles anytime', 'From the Team page.'],
    ],
    faq: [['How many seats are free?', 'All of them. Team seats are unlimited on the free plan.']],
  },
  'mfa-sso': {
    headline: 'Secure sign-in for your whole team',
    sub: 'Two-step verification for everyone. Single sign-on with SAML or OIDC when you need it.',
    visual: {
      kind: 'settings',
      title: 'Security',
      rows: [
        { label: 'Require two-step verification', on: true },
        { label: 'Authenticator apps and passkeys', on: true },
        { label: 'Single sign-on (SAML or OIDC)', on: false },
        { label: 'Backup codes', value: 'Generated' },
      ],
    },
    features: [
      ['shield', 'Two-step verification', 'Authenticator apps, passkeys and backup codes.'],
      ['life', 'Require it for all', 'Admins can make two-step verification mandatory.'],
      ['link', 'Single sign-on', 'Sign in through your identity provider.'],
    ],
    steps: [
      ['Turn it on', 'From Settings, Security.'],
      ['Choose methods', 'Authenticator, passkey or both.'],
      ['Enforce', 'Require it for the whole workspace.'],
    ],
    faq: [['Is two-step verification free?', 'Yes. Single sign-on is a premium feature.']],
  },
  'audit-logs': {
    headline: 'A record of every sensitive action',
    sub: 'Who changed a role, rotated a key or connected a channel, and when. Searchable and tamper-evident.',
    visual: {
      kind: 'list',
      title: 'Audit log',
      rows: [
        { title: 'Mia K. created an API key', meta: 'Today 10:42 · 102.89.0.1', chip: 'Key' },
        { title: 'You changed Tunde A. to Admin', meta: 'Today 09:15', chip: 'Role' },
        { title: 'Telegram bot connected', meta: 'Yesterday 17:03', chip: 'Channel' },
      ],
    },
    features: [
      ['file', 'Searchable', 'Filter by person, action or date.'],
      ['shield', 'Append-only', 'Entries cannot be edited or removed.'],
      ['book', 'Long retention', 'Keep records for up to a year.'],
    ],
    steps: [
      ['Actions are recorded', 'Automatically.'],
      ['Search the log', 'Find who did what.'],
      ['Export', 'When an auditor asks.'],
    ],
    faq: [['Is this free?', 'Audit logs and long retention are a premium feature.']],
  },
};
