// Sample data used ONLY while an endpoint does not exist on the backend yet (see lib/api.ts).
// Once the backend returns a real response for a route, this file is never consulted for it.
import { getSession } from './session';

type Row = Record<string, unknown> & { id: string };
const ago = (mins: number) => new Date(Date.now() - mins * 60_000).toISOString();
let seq = 100;
const nid = (p: string) => `${p}_${(seq++).toString(36)}`;

const db: Record<string, Row[]> = {
  conversations: [
    {
      id: 'cnv_1',
      contact_id: 'con_1',
      contact_name: 'Sarah K',
      channel: 'web',
      status: 'open',
      mode: 'ai',
      agent_id: 'agt_support',
      agent_name: 'Customer Support',
      assigned_user_id: null,
      ticket_id: null,
      priority: 'normal',
      tags: [],
      unread_count: 2,
      last_message: "I can't find my order confirmation",
      last_message_at: ago(4),
      created_at: ago(60),
    },
    {
      id: 'cnv_2',
      contact_id: 'con_2',
      contact_name: 'James L',
      channel: 'whatsapp',
      status: 'pending',
      mode: 'human',
      agent_id: 'agt_sales',
      agent_name: 'Sales',
      assigned_user_id: 'usr_2',
      ticket_id: 'tkt_3',
      priority: 'low',
      tags: ['pricing'],
      unread_count: 0,
      last_message: 'Do you offer enterprise pricing?',
      last_message_at: ago(95),
      created_at: ago(300),
    },
    {
      id: 'cnv_3',
      contact_id: 'con_3',
      contact_name: 'Amir Hassan',
      channel: 'telegram',
      status: 'open',
      mode: 'human',
      agent_id: 'agt_support',
      agent_name: 'Customer Support',
      assigned_user_id: 'usr_3',
      ticket_id: null,
      priority: 'high',
      tags: ['damaged'],
      unread_count: 1,
      last_message: 'Damaged item received',
      last_message_at: ago(130),
      created_at: ago(400),
    },
    {
      id: 'cnv_4',
      contact_id: 'con_4',
      contact_name: 'Lena Müller',
      channel: 'email',
      status: 'resolved',
      mode: 'ai',
      agent_id: 'agt_support',
      agent_name: 'Customer Support',
      assigned_user_id: null,
      ticket_id: null,
      priority: 'normal',
      tags: [],
      unread_count: 0,
      last_message: 'Thanks, that worked!',
      last_message_at: ago(600),
      created_at: ago(900),
    },
  ],
  tickets: [
    {
      id: 'tkt_1',
      number: 1038,
      subject: 'Order confirmation not received',
      description: 'Customer did not get the confirmation email for order 8812.',
      status: 'open',
      priority: 'normal',
      category: 'orders',
      contact_id: 'con_1',
      contact_name: 'Sarah K',
      conversation_id: 'cnv_1',
      assignee_id: null,
      assignee_name: null,
      created_by: 'ai',
      tags: [],
      sla_due_at: ago(-190),
      sla_breached: false,
      created_at: ago(50),
      resolved_at: null,
    },
    {
      id: 'tkt_2',
      number: 1039,
      subject: 'Double charge on invoice',
      description: 'Charged twice on 24 November.',
      status: 'open',
      priority: 'high',
      category: 'payments',
      contact_id: 'con_5',
      contact_name: 'Emily Watson',
      conversation_id: null,
      assignee_id: 'usr_3',
      assignee_name: 'Mia',
      created_by: 'ai',
      tags: ['refund'],
      sla_due_at: ago(-40),
      sla_breached: false,
      created_at: ago(180),
      resolved_at: null,
    },
    {
      id: 'tkt_3',
      number: 1041,
      subject: 'Enterprise pricing call',
      description: 'Wants SSO and audit logs.',
      status: 'pending',
      priority: 'low',
      category: 'sales',
      contact_id: 'con_2',
      contact_name: 'James L',
      conversation_id: 'cnv_2',
      assignee_id: 'usr_2',
      assignee_name: 'Tunde',
      created_by: 'form',
      tags: [],
      sla_due_at: ago(-1300),
      sla_breached: false,
      created_at: ago(400),
      resolved_at: null,
    },
  ],
  contacts: [
    {
      id: 'con_1',
      name: 'Sarah K',
      email: 'sarah@example.com',
      phone: null,
      external_id: 'u_88',
      identities: [{ channel: 'web', external_id: 'sarah@example.com' }],
      attributes: { plan: 'pro' },
      tags: [],
      conversations_count: 3,
      tickets_count: 1,
      first_seen_at: ago(20000),
      last_seen_at: ago(4),
    },
    {
      id: 'con_2',
      name: 'James L',
      email: null,
      phone: '+2348012345678',
      external_id: null,
      identities: [{ channel: 'whatsapp', external_id: '+2348012345678' }],
      attributes: {},
      tags: ['lead'],
      conversations_count: 1,
      tickets_count: 1,
      first_seen_at: ago(4000),
      last_seen_at: ago(95),
    },
    {
      id: 'con_3',
      name: 'Amir Hassan',
      email: null,
      phone: null,
      external_id: null,
      identities: [{ channel: 'telegram', external_id: '5551234' }],
      attributes: {},
      tags: [],
      conversations_count: 2,
      tickets_count: 0,
      first_seen_at: ago(9000),
      last_seen_at: ago(130),
    },
    {
      id: 'con_4',
      name: 'Lena Müller',
      email: 'lena@studio.de',
      phone: null,
      external_id: 'u_12',
      identities: [{ channel: 'email', external_id: 'lena@studio.de' }],
      attributes: { plan: 'free' },
      tags: [],
      conversations_count: 4,
      tickets_count: 2,
      first_seen_at: ago(30000),
      last_seen_at: ago(600),
    },
  ],
  agents: [
    {
      id: 'agt_support',
      name: 'Customer Support',
      type: 'support',
      status: 'active',
      version: 4,
      tone: 'friendly',
      response_delay: 'human_like',
      languages: ['en'],
      model: 'default-large',
      knowledge_base_ids: ['kb_1'],
      tools: ['create_ticket', 'get_order_status'],
      fallback_agent_id: null,
      updated_at: ago(1500),
    },
    {
      id: 'agt_payments',
      name: 'Payment Support',
      type: 'payment',
      status: 'active',
      version: 2,
      tone: 'empathetic',
      response_delay: 'fixed',
      languages: ['en', 'fr'],
      model: 'default-large',
      knowledge_base_ids: ['kb_2'],
      tools: ['create_ticket', 'send_email'],
      fallback_agent_id: 'agt_support',
      updated_at: ago(3000),
    },
    {
      id: 'agt_sales',
      name: 'Sales',
      type: 'sales',
      status: 'draft',
      version: 1,
      tone: 'playful',
      response_delay: 'instant',
      languages: ['en'],
      model: 'default-large',
      knowledge_base_ids: ['kb_1'],
      tools: ['send_email'],
      fallback_agent_id: 'agt_support',
      updated_at: ago(500),
    },
  ],
  'knowledge-bases': [
    {
      id: 'kb_1',
      name: 'Help center',
      sources_count: 3,
      chunks_count: 412,
      status: 'ready',
      offline_safe: true,
      updated_at: ago(2000),
    },
    {
      id: 'kb_2',
      name: 'Billing docs',
      sources_count: 1,
      chunks_count: 96,
      status: 'ready',
      offline_safe: false,
      updated_at: ago(5000),
    },
  ],
  channels: [
    {
      id: 'chn_1',
      type: 'web',
      name: 'Website widget',
      status: 'active',
      default_agent_id: 'agt_support',
      last_event_at: ago(3),
      last_error: null,
      created_at: ago(40000),
    },
    {
      id: 'chn_2',
      type: 'telegram',
      name: 'Acme Support Bot',
      status: 'active',
      default_agent_id: 'agt_support',
      last_event_at: ago(130),
      last_error: null,
      created_at: ago(9000),
    },
    {
      id: 'chn_3',
      type: 'whatsapp',
      name: 'WhatsApp +234 801 234 5678',
      status: 'pending_approval',
      default_agent_id: null,
      last_event_at: null,
      last_error: null,
      created_at: ago(300),
    },
  ],
  webhooks: [
    {
      id: 'whk_1',
      url: 'https://acme.com/hooks/chat',
      events: ['ticket.created', 'conversation.resolved'],
      active: true,
      secret_last4: 'a9f2',
      failure_count: 0,
      last_delivery_at: ago(45),
      created_at: ago(9000),
    },
  ],
  'api-keys': [
    {
      id: 'key_1',
      name: 'Website widget',
      type: 'public',
      prefix: 'pk_live_8f2a',
      scopes: [],
      last_used_at: ago(3),
      created_at: ago(40000),
      revoked_at: null,
    },
    {
      id: 'key_2',
      name: 'Backend server',
      type: 'secret',
      prefix: 'sk_live_41bc',
      scopes: ['conversations:read', 'tickets:write'],
      last_used_at: ago(120),
      created_at: ago(20000),
      revoked_at: null,
    },
  ],
  members: [
    {
      id: 'usr_1',
      user_id: 'usr_1',
      name: 'You',
      email: 'you@acme.com',
      role: 'owner',
      status: 'active',
      skills: [],
      last_active_at: ago(1),
    },
    {
      id: 'usr_2',
      user_id: 'usr_2',
      name: 'Tunde A.',
      email: 'tunde@acme.com',
      role: 'agent',
      status: 'active',
      skills: ['sales'],
      last_active_at: ago(30),
    },
    {
      id: 'usr_3',
      user_id: 'usr_3',
      name: 'Mia K.',
      email: 'mia@acme.com',
      role: 'admin',
      status: 'invited',
      skills: ['billing'],
      last_active_at: null,
    },
  ],
};

const defaults: Record<string, Record<string, unknown>> = {
  tickets: {
    number: 1100,
    status: 'open',
    priority: 'normal',
    category: null,
    created_by: 'human',
    tags: [],
    sla_breached: false,
    resolved_at: null,
    assignee_id: null,
    assignee_name: null,
    contact_id: 'con_1',
    contact_name: 'Sarah K',
    conversation_id: null,
    description: '',
  },
  contacts: {
    phone: null,
    external_id: null,
    identities: [],
    attributes: {},
    tags: [],
    conversations_count: 0,
    tickets_count: 0,
  },
  agents: {
    status: 'draft',
    version: 1,
    tone: 'friendly',
    response_delay: 'human_like',
    languages: ['en'],
    model: 'default-large',
    knowledge_base_ids: [],
    tools: [],
    fallback_agent_id: null,
  },
  'knowledge-bases': { sources_count: 0, chunks_count: 0, status: 'indexing', offline_safe: false },
  channels: { status: 'connecting', default_agent_id: null, last_event_at: null, last_error: null },
  webhooks: { active: true, failure_count: 0, last_delivery_at: null, secret_last4: 'x7k2' },
  'api-keys': { scopes: [], last_used_at: null, revoked_at: null },
  members: { status: 'invited', skills: [], last_active_at: null },
  conversations: {
    status: 'open',
    mode: 'ai',
    priority: 'normal',
    tags: [],
    unread_count: 0,
    ticket_id: null,
  },
};

const user = (email = 'you@acme.com') => {
  const s = typeof window !== 'undefined' ? getSession() : null;
  const e = s?.user.email ?? email;
  return {
    id: s?.user.id ?? 'usr_1',
    email: e,
    name: s?.user.name ?? e.split('@')[0].replace(/^./, (c) => c.toUpperCase()),
    avatar_url: null,
    email_verified: true,
    mfa_enabled: false,
    locale: 'en',
    created_at: ago(90000),
  };
};
const intentIsRegister = () =>
  typeof window !== 'undefined' && sessionStorage.getItem('autchat_intent') === 'register';
const tokens = (email?: string) => ({
  access_token: 'dev-access-token',
  expires_in: 900,
  user: user(email),
  is_new_user: intentIsRegister(),
});
let widgetSettings: Record<string, unknown> = {
  color: '#1d71ea',
  greeting: 'Hi there! How can we help?',
  position: 'right',
};
let installChecks = 0;

let tenant: Record<string, unknown> = {
  id: 'ten_1',
  name: 'Acme Ltd',
  slug: 'acme',
  plan: 'free',
  timezone: 'Africa/Lagos',
  locale: 'en',
  retention_days: 365,
  mfa_required: false,
  allowed_domains: ['acme.com'],
  created_at: ago(90000),
};
let me: Record<string, unknown> | null = null;

export type MockResult = { status: number; data: unknown };

export function mock(
  method: string,
  path: string,
  query: URLSearchParams,
  body: unknown
): MockResult {
  const b = (body ?? {}) as Record<string, unknown>;
  const ok = (data: unknown, status = 200): MockResult => ({ status, data });

  // ----- auth
  if (path === '/auth/otp/request') return ok({ sent: true, expires_in: 600, resend_in: 30 });
  if (path === '/auth/otp/verify') return ok(tokens(String(b.email ?? '')));
  if (path === '/auth/magic-link/verify' || path === '/auth/mfa/verify') return ok(tokens());
  const authz = path.match(/^\/auth\/oauth\/([a-z]+)\/authorize$/);
  if (authz)
    return ok({
      authorization_url: `${window.location.origin}/auth/callback/${authz[1]}?code=dev&state=dev-state`,
      state: 'dev-state',
    });
  if (/^\/auth\/oauth\/[a-z]+\/callback$/.test(path))
    return ok({ ...tokens(), is_new_user: false });
  if (path === '/auth/logout') return ok({ ok: true });
  // Better Auth's browser redirect flow: the real API returns the provider URL.
  // In bypass mode, send the browser straight to our callback page.
  if (path === '/auth/sign-in/social') {
    const provider = b.provider === 'github' ? 'github' : 'google';
    return ok({
      url: `${typeof window !== 'undefined' ? window.location.origin : ''}/auth/callback?provider=${provider}`,
      redirect: true,
    });
  }

  // ----- me
  if (path === '/me') {
    if (method === 'PATCH') me = { ...(me ?? user()), ...b };
    return ok(me ?? user());
  }
  if (path === '/me/sessions')
    return ok({
      data: [
        {
          id: 'ses_1',
          device: 'Chrome on macOS',
          ip: '102.89.0.1',
          created_at: ago(300),
          last_used_at: ago(1),
          current: true,
        },
        {
          id: 'ses_2',
          device: 'Safari on iPhone',
          ip: '102.89.0.9',
          created_at: ago(5000),
          last_used_at: ago(900),
          current: false,
        },
      ],
      next_cursor: null,
      has_more: false,
    });
  if (/^\/me\/sessions\//.test(path)) return ok({ ok: true });
  if (path === '/me/mfa/factors') return ok({ data: [], next_cursor: null, has_more: false });
  if (path === '/me/mfa/totp/setup')
    return ok({
      secret: 'JBSWY3DPEHPK3PXP',
      otpauth_uri: 'otpauth://totp/autchat:you?secret=JBSWY3DPEHPK3PXP&issuer=autchat',
    });
  if (path === '/me/mfa/totp/confirm')
    return ok({
      backup_codes: ['4821-7730', '1904-5567', '9033-2218', '6650-1479', '3382-9041', '7716-0852'],
    });

  // ----- onboarding / widget
  if (path === '/widget-settings') {
    if (method !== 'GET') widgetSettings = { ...widgetSettings, ...b };
    return ok(widgetSettings);
  }
  if (path === '/widget-settings/install') {
    installChecks++;
    return ok({ public_key: 'pk_live_8f2a91c3', detected: installChecks > 2 });
  }

  // ----- organisations
  if (path === '/tenants') {
    if (method === 'POST')
      return ok({ id: nid('org'), name: String(b.name ?? 'New organisation'), plan: 'free' }, 201);
    return ok({ data: [{ id: 'org_1', name: tenant.name, plan: 'free' }] });
  }

  // ----- workspace
  if (path === '/tenant') {
    if (method === 'PATCH') tenant = { ...tenant, ...b };
    return ok(tenant);
  }
  if (path === '/analytics/overview') {
    const r = query.get('range') === '30d' ? '30d' : '7d';
    const k = r === '30d' ? 4 : 1;
    return ok({
      range: r,
      conversations: 1240 * k,
      first_response_seconds: r === '30d' ? 11 : 8,
      ai_resolution_rate: r === '30d' ? 0.66 : 0.71,
      handoff_rate: r === '30d' ? 0.22 : 0.19,
      csat: r === '30d' ? 4.5 : 4.6,
      open_tickets: 14,
      by_channel: [
        { channel: 'web', count: 420 * k },
        { channel: 'whatsapp', count: 360 * k },
        { channel: 'telegram', count: 210 * k },
        { channel: 'email', count: 150 * k },
        { channel: 'sms', count: 70 * k },
        { channel: 'instagram', count: 60 * k },
        { channel: 'messenger', count: 95 * k },
      ],
    });
  }
  if (path === '/billing' || path === '/usage')
    return ok({
      plan: 'free',
      add_ons: [
        { id: 'live', name: 'Live agents (hours)', quantity: 40, unit_price: 1, currency: 'USD' },
      ],
      seats_used: 3,
      seats_limit: 999,
      messages_used: 8420,
      messages_limit: 20000,
      ai_tokens_used: 1_240_000,
      ai_tokens_limit: 5_000_000,
      renews_at: ago(-12000),
    });

  if (path === '/invitations' && method === 'POST') {
    const email = String(b.email ?? 'new@acme.com');
    const row = {
      id: nid('usr'),
      user_id: nid('usr'),
      name: email.split('@')[0],
      email,
      role: b.role ?? 'agent',
      status: 'invited',
      skills: [],
      last_active_at: null,
    } as Row;
    db.members.unshift(row);
    return ok(row, 201);
  }

  // ----- generic collections: /things, /things/:id
  const m = path.match(/^\/([a-z-]+)(?:\/([^/]+))?$/);
  if (m && db[m[1]]) {
    const [, coll, id] = m;
    const rows = db[coll];
    if (!id) {
      if (method === 'GET') {
        const q = (query.get('q') ?? '').toLowerCase();
        const data = (
          q ? rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q)) : rows
        ).map((r) => ({ ...r }));
        return ok({ data, next_cursor: null, has_more: false });
      }
      if (method === 'POST') {
        const row = {
          id: nid(coll.slice(0, 3)),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          ...(defaults[coll] ?? {}),
          ...b,
        } as Row;
        if (coll === 'tickets') row.number = 1100 + rows.length;
        if (coll === 'api-keys') {
          row.prefix = `${b.type === 'public' ? 'pk' : 'sk'}_live_${Math.random().toString(36).slice(2, 6)}`;
          row.secret = `${row.prefix}_${Math.random().toString(36).slice(2, 18)}`;
        }
        if (coll === 'webhooks') row.secret = `whsec_${Math.random().toString(36).slice(2, 18)}`;
        rows.unshift(row);
        return ok(row, 201);
      }
    } else {
      const i = rows.findIndex((r) => r.id === id);
      if (i === -1)
        return { status: 404, data: { error: { code: 'not_found', message: 'Not found' } } };
      if (method === 'GET') return ok(rows[i]);
      if (method === 'PATCH') {
        rows[i] = { ...rows[i], ...b };
        return ok(rows[i]);
      }
      if (method === 'DELETE') {
        rows.splice(i, 1);
        return ok({ ok: true });
      }
    }
  }

  // ----- anything else (widget events, etc.): accept so the flow continues
  if (method !== 'GET') return ok({ ok: true });
  return {
    status: 404,
    data: { error: { code: 'not_found', message: `No sample data for ${path}` } },
  };
}
