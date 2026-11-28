type Msg = { from: 'you' | 'ai' | 'human' | 'sys'; text: string; tag?: string };
export type Solution = {
  headline: string;
  sub: string;
  problem: string;
  how: [string, string][];
  convo: { title: string; messages: Msg[] };
  outcomes: string[];
};

export const solutions: Record<string, Solution> = {
  'customer-support': {
    headline: 'Answer common questions instantly, keep your team for the hard ones',
    sub: 'An AI agent handles the repeat questions on every channel. Your team picks up what needs a person.',
    problem:
      'The same ten questions arrive all day, on five different channels, and your team answers each one by hand.',
    how: [
      [
        'One agent, every channel',
        'The same AI agent answers on your site, WhatsApp, Telegram and email.',
      ],
      [
        'It only uses your content',
        'Answers come from your help center and files, with sources shown.',
      ],
      [
        'People take over cleanly',
        'When a customer asks, a teammate sees a summary and continues.',
      ],
    ],
    convo: {
      title: 'Web chat',
      messages: [
        { from: 'you', text: 'How do I change my billing email?' },
        {
          from: 'ai',
          tag: 'AI agent',
          text: 'Go to Settings, then Billing, and edit the billing email. Want me to send you the guide?',
        },
        { from: 'you', text: 'That worked, thanks.' },
      ],
    },
    outcomes: [
      'Repeat questions answered without a person',
      'Every chat has an owner and a history',
      'Gaps in your help content show up on their own',
    ],
  },
  'payment-support': {
    headline: 'Handle refunds and failed payments safely',
    sub: 'A payment agent with tightly limited knowledge and tools, and an easy way to bring in a human.',
    problem:
      'Payment questions are urgent and sensitive. You cannot afford an AI that guesses, or shares the wrong thing.',
    how: [
      [
        'A focused agent',
        'Give the payment agent only your billing documents and the tools it needs.',
      ],
      ['Guardrails', 'Set topics it must refuse and information it must never reveal.'],
      ['Escalate on keywords', 'Words like “chargeback” or “fraud” go straight to a teammate.'],
    ],
    convo: {
      title: 'WhatsApp',
      messages: [
        { from: 'you', text: 'I was charged twice for order 8812.' },
        {
          from: 'ai',
          tag: 'AI agent · Payment Support',
          text: 'I’m sorry about that. I can see two charges. I’ve opened a ticket for our billing team and sent you a confirmation.',
        },
        { from: 'sys', text: 'Ticket #1039 created · priority high' },
      ],
    },
    outcomes: [
      'Sensitive topics stay in the right hands',
      'Tickets carry the details the team needs',
      'Customers get a fast first reply, day or night',
    ],
  },
  sales: {
    headline: 'Talk to visitors while they are still interested',
    sub: 'Answer pricing and product questions straight away, and capture the lead for your team.',
    problem: 'A visitor with a buying question leaves the page because nobody replies in time.',
    how: [
      ['Reply instantly', 'A sales agent answers common product and plan questions.'],
      ['Qualify', 'It asks a couple of questions and records the answers on the contact.'],
      ['Hand to your team', 'A teammate picks up warm leads with the context attached.'],
    ],
    convo: {
      title: 'Pricing page',
      messages: [
        { from: 'you', text: 'Do you offer enterprise pricing?' },
        {
          from: 'ai',
          tag: 'AI agent · Sales',
          text: 'Yes. Enterprise adds single sign-on, audit logs and custom limits. What is your team size?',
        },
        { from: 'you', text: 'Around 80 people.' },
        { from: 'sys', text: 'Lead captured · assigned to Ada' },
      ],
    },
    outcomes: [
      'No question waits for an office hour',
      'Leads arrive with their answers attached',
      'Your team spends time on the conversations that matter',
    ],
  },
  onboarding: {
    headline: 'Guide new users through setup in chat',
    sub: 'An onboarding agent answers setup questions inside your product, right when people get stuck.',
    problem: 'New users hit a snag in their first session and quietly leave.',
    how: [
      ['In your app', 'Add the widget or mobile SDK where users are working.'],
      ['Context-aware', 'Pass the user and plan so answers fit them.'],
      ['Escalate gently', 'Hand off to a teammate when a setup needs a person.'],
    ],
    convo: {
      title: 'In-app chat',
      messages: [
        { from: 'you', text: 'How do I connect my Telegram bot?' },
        {
          from: 'ai',
          tag: 'AI agent · Onboarding',
          text: 'Create a bot with BotFather, then paste its token in Channels, Telegram. I can walk you through it.',
        },
      ],
    },
    outcomes: [
      'Fewer users stall during setup',
      'Common setup questions answered at once',
      'You learn which steps confuse people',
    ],
  },
  fintech: {
    headline: 'Support for money products, with the right guardrails',
    sub: 'Fast, careful answers on payments, accounts and transfers, with clear escalation to your team.',
    problem: 'Customers ask about money at all hours, and a wrong answer is costly.',
    how: [
      ['Narrow, careful agents', 'Limit each agent to approved material and tools.'],
      ['Verified customers', 'Identify signed-in users securely before discussing accounts.'],
      ['A record of everything', 'Audit logs and ticket history for your compliance team.'],
    ],
    convo: {
      title: 'Telegram',
      messages: [
        { from: 'you', text: 'My transfer is stuck.' },
        {
          from: 'ai',
          tag: 'AI agent',
          text: 'I’m sorry. I’ve created a ticket for our payments team with your transfer details. You will get an update here.',
        },
        { from: 'sys', text: 'Ticket #1044 created · high priority' },
      ],
    },
    outcomes: [
      'Sensitive questions reach the right people',
      'Every action is recorded',
      'Customers are never left waiting without a reply',
    ],
  },
  ecommerce: {
    headline: 'Order status, returns and product questions, handled',
    sub: 'Connect your order system as a tool, and let an agent answer “where is my order?” in seconds.',
    problem: '“Where is my parcel?” is most of your inbox.',
    how: [
      ['Look up orders', 'Register your order endpoint as a custom tool.'],
      ['Handle returns', 'Open a ticket with the order and reason.'],
      ['Meet customers where they are', 'WhatsApp, Instagram, email and your site.'],
    ],
    convo: {
      title: 'WhatsApp',
      messages: [
        { from: 'you', text: 'Where is my parcel?' },
        {
          from: 'ai',
          tag: 'AI agent · tool: get_order_status',
          text: 'Order #8812 shipped on Monday and should arrive tomorrow.',
        },
      ],
    },
    outcomes: [
      'Order questions answered without a person',
      'Returns start with the right details',
      'One inbox for every channel you sell on',
    ],
  },
  saas: {
    headline: 'In-app help, bug reports and feedback in one place',
    sub: 'Answer how-to questions, turn bug reports into tickets and collect ideas from your users.',
    problem:
      'Bug reports, how-to questions and feature requests are scattered across email and chat.',
    how: [
      ['Help inside your product', 'The widget knows who the user is.'],
      ['Bugs become tickets', 'With the details a developer needs.'],
      ['An ideas board', 'Users vote on what to build next.'],
    ],
    convo: {
      title: 'In-app chat',
      messages: [
        { from: 'you', text: 'The CSV export fails when I pick a date range.' },
        {
          from: 'ai',
          tag: 'AI agent',
          text: 'Thanks for reporting it. Which range did you pick? I’ll include that in the ticket.',
        },
        { from: 'sys', text: 'Ticket #1052 created · assigned to engineering' },
      ],
    },
    outcomes: [
      'Bug reports arrive with useful detail',
      'Users see what is planned',
      'Developers get tickets, not screenshots in email',
    ],
  },
  education: {
    headline: 'Answer student and parent questions around the clock',
    sub: 'Admissions, schedules and fees answered at any hour, with staff stepping in when needed.',
    problem: 'Questions pile up overnight and in busy enrolment weeks.',
    how: [
      ['Answer from your handbook', 'Add your school’s documents as knowledge.'],
      ['Any language', 'Agents can reply in the language the person writes in.'],
      ['Staff when needed', 'Hand off to the right office.'],
    ],
    convo: {
      title: 'Website',
      messages: [
        { from: 'you', text: 'When does the application close?' },
        {
          from: 'ai',
          tag: 'AI agent',
          text: 'Applications close on the date in our admissions handbook. I can send you the link.',
        },
      ],
    },
    outcomes: [
      'Fewer repeated calls and emails',
      'Answers available outside office hours',
      'Staff time goes to complex cases',
    ],
  },
  healthcare: {
    headline: 'Appointments and general questions, with care for privacy',
    sub: 'Handle scheduling and general information, and send anything clinical to a person.',
    problem: 'Front desks spend the day on scheduling and directions.',
    how: [
      ['Limit what the AI covers', 'Keep it to logistics and general information.'],
      ['Refuse clinical advice', 'Set topics the agent must decline and route to staff.'],
      ['Control retention', 'Choose how long conversations are kept.'],
    ],
    convo: {
      title: 'Website',
      messages: [
        { from: 'you', text: 'Can I move my appointment to Friday?' },
        {
          from: 'ai',
          tag: 'AI agent',
          text: 'I can’t change bookings myself, so I’m passing you to our front desk team now.',
        },
        { from: 'sys', text: 'Handed to a teammate' },
      ],
    },
    outcomes: [
      'Routine questions answered quickly',
      'Anything clinical goes to a person',
      'You decide what is stored and for how long',
    ],
  },
  travel: {
    headline: 'Booking changes and guest requests, on the channels guests use',
    sub: 'Answer questions on WhatsApp and email, and keep every request in one place.',
    problem: 'Guests message on whichever app they like, and requests get lost.',
    how: [
      ['Every channel together', 'WhatsApp, email and web in one inbox.'],
      ['Tickets for requests', 'Each change request has an owner.'],
      ['Proactive updates', 'Message guests about changes on their channel.'],
    ],
    convo: {
      title: 'WhatsApp',
      messages: [
        { from: 'you', text: 'Can we check in early tomorrow?' },
        {
          from: 'ai',
          tag: 'AI agent',
          text: 'I’ve noted your request and passed it to the front desk. They will confirm here.',
        },
        { from: 'sys', text: 'Ticket #1060 created' },
      ],
    },
    outcomes: [
      'No request falls through the cracks',
      'Guests get a reply on the app they used',
      'Staff see the full history',
    ],
  },
  startups: {
    headline: 'Launch support in an afternoon, for free',
    sub: 'Everything you need to start talking to customers, with no cost until you want more agents or seats.',
    problem: 'You need real support now, and no budget for a heavy tool.',
    how: [
      ['Free to start', 'The widget, all channels, the inbox and one AI agent cost nothing.'],
      ['Set up in minutes', 'A short guided setup creates your first agent.'],
      ['Grow when ready', 'Add agents and seats only when you need them.'],
    ],
    convo: {
      title: 'Day one',
      messages: [
        { from: 'sys', text: 'Workspace created · 1 AI agent ready' },
        { from: 'you', text: 'Do you support WhatsApp?' },
        { from: 'ai', tag: 'AI agent', text: 'Yes, and Telegram, email, SMS and more.' },
      ],
    },
    outcomes: [
      'Live support without a budget',
      'A path to grow without switching tools',
      'No contract and no trial clock',
    ],
  },
  'growing-teams': {
    headline: 'Routing, deadlines and reports as volume grows',
    sub: 'Add agents and seats, route conversations by topic and keep an eye on response times.',
    problem: 'One shared inbox stops working when ten people share it.',
    how: [
      ['Route by topic', 'Send each chat to the right agent or person.'],
      ['Deadlines that matter', 'Set SLAs by priority.'],
      ['See what works', 'Reports on speed, resolution and gaps.'],
    ],
    convo: {
      title: 'Inbox',
      messages: [
        { from: 'sys', text: 'Routed to Payment Support · priority high · SLA 1 hour' },
        { from: 'human', tag: 'Mia', text: 'On it. Checking the invoice now.' },
      ],
    },
    outcomes: [
      'Everyone knows what they own',
      'Urgent work is never buried',
      'You can see where to improve',
    ],
  },
  enterprise: {
    headline: 'Security and control for larger organisations',
    sub: 'Single sign-on, audit logs, custom limits and a team that works with you on rollout.',
    problem: 'Security reviews, access control and audit requirements slow every new tool down.',
    how: [
      ['Identity', 'Single sign-on and mandatory two-step verification.'],
      ['Accountability', 'Audit logs of sensitive actions.'],
      ['Control', 'Roles, retention settings and custom limits.'],
    ],
    convo: {
      title: 'Security settings',
      messages: [
        {
          from: 'sys',
          text: 'Single sign-on enabled · two-step verification required for all members',
        },
      ],
    },
    outcomes: [
      'A clear answer for your security team',
      'Access matches each person’s job',
      'A record you can show an auditor',
    ],
  },
};
