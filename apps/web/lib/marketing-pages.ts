type Product = readonly [
  headline: string,
  example: string,
  benefits: readonly string[],
  steps: readonly string[],
];

export const products: Record<string, Product> = {
  'ai-agents': [
    'Give routine support questions an AI agent',
    'Customer asks about a refund → Agent checks billing guidance → Teammate handles the exception',
    [
      'Answer from approved support material.',
      'Give each agent a focused job and tone.',
      'Hand exceptions to a teammate with the thread attached.',
    ],
    [
      'Choose your agent’s goal.',
      'Add the knowledge it should use.',
      'Test a routine question and an escalation.',
    ],
  ],
  'team-inbox': [
    'Give every conversation an owner',
    'Web chat → Delivery question → Assigned to order support',
    [
      'Bring messages from connected channels into one inbox.',
      'See who owns an open conversation.',
      'Read earlier replies before taking over.',
    ],
    ['Connect a channel.', 'Assign an incoming conversation.', 'Reply from the same thread.'],
  ],
  tickets: [
    'Track the work that starts in chat',
    'Export issue → High priority → Assigned for investigation',
    [
      'Capture a request that needs follow-up.',
      'Separate urgent work from routine questions.',
      'Keep ticket activity with the customer context.',
    ],
    [
      'Open the customer’s conversation.',
      'Create a ticket with the issue and priority.',
      'Assign someone to investigate.',
    ],
  ],
  'knowledge-base': [
    'Give agents a source for their answers',
    'Billing knowledge base → Refund policy → Source ready',
    [
      'Organize support material by topic.',
      'Add a source from your website.',
      'Check the source before enabling replies on that topic.',
    ],
    [
      'Create a knowledge base.',
      'Add your support source.',
      'Test that the agent can answer a question from it.',
    ],
  ],
  'web-widget': [
    'Put support on the page where customers need it',
    'Checkout page → Help widget → Conversation in inbox',
    [
      'Let visitors start a chat without leaving the page.',
      'Bring the conversation into your team inbox.',
      'Use the install settings to confirm the widget is detected.',
    ],
    ['Get the widget install settings.', 'Install it on your site.', 'Send a test conversation.'],
  ],
  whatsapp: [
    'Handle WhatsApp conversations alongside web chat',
    'WhatsApp → Where is my parcel? → Order support',
    [
      'Keep replies in the channel customers used.',
      'Give incoming messages a team owner.',
      'Keep the thread available for follow-up.',
    ],
    [
      'Connect a WhatsApp channel.',
      'Send a test message.',
      'Check assignment and reply from the inbox.',
    ],
  ],
  telegram: [
    'Give Telegram messages a place in your support queue',
    'Telegram bot → Transfer question → Billing queue',
    [
      'Use a bot as the customer entry point.',
      'Review incoming Telegram conversations with other channels.',
      'Give exceptions to the teammate who can resolve them.',
    ],
    ['Prepare your Telegram bot.', 'Connect the channel.', 'Send a message and verify the reply.'],
  ],
  'mobile-sdk': [
    'Let customers ask for help inside your app',
    'App settings → Support conversation → Reply in the same thread',
    [
      'Keep support close to the feature that prompted the question.',
      'Share only the app context needed for support.',
      'Give your team a conversation to follow up on.',
    ],
    [
      'Choose the screen where help belongs.',
      'Define the context to include.',
      'Check the message and reply on a test device.',
    ],
  ],
  'offline-mode': [
    'Make interrupted conversations easier to resume',
    'Connection lost → Message pending → Retry after reconnecting',
    [
      'Make pending messages distinguishable from sent messages.',
      'Give users a clear recovery path after losing a connection.',
      'Keep the conversation visible so users can resume.',
    ],
    [
      'Start a conversation on a test device.',
      'Disconnect before sending a reply.',
      'Reconnect and check what reached the inbox.',
    ],
  ],
  analytics: [
    'See where conversations slow down',
    'Analytics overview → 7-day view → Review conversation activity',
    [
      'Review support activity for a selected period.',
      'Compare patterns before changing coverage.',
      'Use recurring questions to decide what to document next.',
    ],
    [
      'Open the analytics overview.',
      'Choose a reporting range.',
      'Review the result with your support team.',
    ],
  ],
};

type Scenario = readonly [problem: string, handling: string, question: string, reply: string];

export const scenarios: Record<string, Scenario> = {
  'customer-support': [
    'Routine questions crowd out complicated requests.',
    'Use approved answers for repeat questions and route exceptions to a teammate.',
    'How can I change my delivery address?',
    'I can explain the address change policy. I’ll send this to order support if the parcel has already shipped.',
  ],
  'payment-support': [
    'Customers want to know what happened to a payment.',
    'Use billing guidance for common questions and route account checks to billing.',
    'My refund hasn’t arrived.',
    'I can explain the refund process. I’ll send your case to billing for an account check.',
  ],
  sales: [
    'A visitor has a buying question before they are ready for a demo.',
    'Answer from product material and send requests for quotes to sales.',
    'Can our support team share an inbox?',
    'Yes. I can show you how the team inbox works and route rollout questions to sales.',
  ],
  onboarding: [
    'New customers get stuck before finishing setup.',
    'Answer setup questions and hand account-specific issues to the onboarding team.',
    'Where do I get my widget key?',
    'Open the widget install settings. If you don’t see a key, I’ll route you to the setup team.',
  ],
  fintech: [
    'Transfer delays can require a private account investigation.',
    'Explain the process and route account-specific checks to verified support.',
    'Why is my transfer pending?',
    'I can explain common reasons for a delay. A specialist can check your transfer after verifying your account.',
  ],
  ecommerce: [
    'Order and return questions arrive across several channels.',
    'Use store policies in replies and assign delivery exceptions to order support.',
    'My parcel arrived damaged.',
    'I’ll pass this to order support so they can review the damage and your replacement options.',
  ],
  saas: [
    'Bug reports arrive without the details engineering needs.',
    'Collect reproduction steps and convert the report into a trackable ticket.',
    'My export fails when I choose CSV.',
    'Which export settings did you use? I’ll include those details in the ticket.',
  ],
  education: [
    'Families ask administrative questions outside office hours.',
    'Answer published schedule and enrollment questions and route private matters to staff.',
    'Where is the enrollment schedule?',
    'I can point you to the published schedule. The admissions team can review individual applications.',
  ],
  healthcare: [
    'Administrative questions share a queue with private matters.',
    'Handle public office information and direct clinical questions to approved care channels.',
    'What time does the office open?',
    'I can share office hours. For care questions, please use the practice’s approved contact channel.',
  ],
  travel: [
    'Booking changes can be urgent and depend on reservation terms.',
    'Explain general policy and send changes to someone who can review the booking.',
    'Can I change tomorrow’s reservation?',
    'I’ll send this to the reservations team so they can check the terms and availability.',
  ],
  startups: [
    'A small team needs help answering the same setup questions.',
    'Start with one channel and document the questions that repeat.',
    'How do I invite a teammate?',
    'Open your workspace members settings. I can connect you with support if the invitation doesn’t arrive.',
  ],
  'growing-teams': [
    'Ownership becomes unclear as more channels and teammates come online.',
    'Assign a team by topic and use tickets for outstanding work.',
    'Who is following up on my issue?',
    'I’ll route this conversation to the team that owns your open ticket.',
  ],
  enterprise: [
    'A larger rollout needs clear access and escalation rules.',
    'Define workspace roles and review sensitive workflows before connecting traffic.',
    'Who can change channel settings?',
    'Ask your workspace administrator to confirm which roles can manage channels.',
  ],
};

export const routeNotes: Record<string, string> = Object.fromEntries(
  Object.entries({
    products: {
      'smart-routing':
        'Create queues around ownership. Send billing requests to billing and export issues to technical support.',
      'custom-tools':
        'Start with a read-only order lookup. Give the tool only the input it needs and confirm when the agent may call it.',
      'human-handoff':
        'Escalate requests that fall outside your policy and keep the conversation history available to the next teammate.',
      'agent-playground':
        'Test an expected question, an ambiguous request, and a request that should go to a human.',
      'agent-builder':
        'Define one goal, add an approved source, and decide what the agent should escalate.',
      'proactive-messages':
        'Offer help on the page where a visitor is likely to need it, such as setup or checkout.',
      contacts:
        'Review earlier conversations alongside the customer’s channel identities before asking for details again.',
      collaboration:
        'Record the action a teammate needs to take in an internal note before handing off a thread.',
      'email-support':
        'Assign email requests alongside chat and follow up in the original conversation.',
      'meta-channels':
        'Plan ownership for Messenger and Instagram before routing both to your support team.',
      sms: 'Keep SMS replies short and move requests involving private details to an approved channel.',
      'channel-hub':
        'Connect one channel at a time and send a test message before moving on to the next.',
      'push-notifications':
        'Use reply notifications to bring a customer back to the conversation that needs their attention.',
      'on-device-ai':
        'Identify which questions can be answered with local context and which require identity or account data.',
      roles:
        'Separate workspace administration from replying to customers using owner, admin, agent, and viewer roles.',
      'mfa-sso':
        'Review multi-factor requirements and sign-in methods with the team responsible for workspace access.',
      'audit-logs':
        'Identify who made a change, when it happened, and which workspace resource it affected.',
      'data-privacy':
        'Review which customer details enter support conversations and set appropriate retention expectations.',
    },
    resources: {
      blog: 'Start with one repeat question your team answers. Document the approved reply and write down when it needs a human review.',
      guides:
        'Connect a channel, invite a teammate, send a test message, and confirm they can pick up the thread.',
      'case-studies':
        'For your own pilot, track first reply time, the questions AI can resolve, and how often a teammate takes over.',
      templates:
        'Try this starter instruction: Answer from the billing policy. If the request falls outside it, route the conversation to billing.',
      'help-center':
        'If a message did not arrive, check that the channel is connected and send a fresh test. Record the channel and time if the problem persists.',
      'contact-support':
        'Include the affected channel, the approximate time, and what you expected to happen. Remove customer secrets from screenshots.',
      community:
        'Share a workflow by describing the support problem, your handoff rule, and what you changed. Leave customer details out.',
    },
    company: {
      about:
        'Autchat brings customer conversations, AI replies, and human follow-up into a shared support workflow.',
      careers: 'There are no published openings listed on this site.',
      security:
        'A workspace can separate access by role and require multi-factor authentication. Review your own access, session, and retention requirements before rollout.',
      terms:
        'The approved terms of service have yet to be published. Contact autchat for the applicable agreement before relying on this page.',
      privacy:
        'The approved privacy notice has yet to be published. Use Manage cookies in the footer to review optional cookie preferences on this device.',
    },
    developers: {
      documentation:
        'Start with the resource you need: conversations, tickets, contacts, agents, or channels.',
      'api-reference':
        'List workspace resources with GET /v1/conversations, GET /v1/tickets, or GET /v1/agents. List responses expose data, next_cursor, and has_more.',
      authentication:
        'Start passwordless authentication with POST /v1/auth/otp/request and verify the emailed code with POST /v1/auth/otp/verify. Keep workspace credentials out of browser scripts.',
      'custom-tools':
        'Start with a lookup tool. Validate its input on the server and return only the fields relevant to the customer request.',
      realtime:
        'Use the documented message sequence to preserve order. Refresh conversation state after a reconnect.',
      quickstarts:
        'Use GET /v1/widget-settings/install to find the widget installation details. Send a test conversation before connecting real traffic.',
      'sample-apps':
        'Build a small integration that starts a test conversation using POST /v1/widget/conversations and follows up through its messages endpoint.',
      changelog:
        'There are no release entries published here yet. Review your installed SDK and API contracts before upgrading.',
      'rate-limits':
        'Handle HTTP 429 by honoring Retry-After when present and applying bounded backoff. Confirm quotas for your deployment before sending production traffic.',
      sandbox:
        'Use synthetic contacts and test messages. Confirm the entire path from channel delivery to human handoff.',
      sdks: 'Choose the app screen where support belongs. Verify the package and installation instructions for your target platform before integrating.',
    },
  }).flatMap(([section, pages]) =>
    Object.entries(pages).map(([slug, note]) => [`/${section}/${slug}`, note])
  )
);
