// Data models used by the dashboard and the widget. This file is the source of truth for the backend:
// every entity below becomes a table/collection, and every endpoint returns these shapes (snake_case, ISO dates).
// See docs/data-models.md for relations, indexes and rules.

export type ID = string;
export type ISODate = string;

/* ---------- identity ---------- */
export type Role = 'owner' | 'admin' | 'agent' | 'viewer';

export type User = {
  id: ID;
  email: string;
  name: string;
  avatar_url: string | null;
  email_verified: boolean;
  mfa_enabled: boolean;
  locale: string;
  created_at: ISODate;
};

export type Tenant = {
  id: ID;
  name: string;
  slug: string;
  plan: 'free';
  timezone: string;
  locale: string;
  retention_days: number;
  mfa_required: boolean;
  allowed_domains: string[];
  created_at: ISODate;
};

export type Member = {
  id: ID;
  user_id: ID;
  name: string;
  email: string;
  role: Role;
  status: 'active' | 'invited' | 'suspended';
  skills: string[];
  last_active_at: ISODate | null;
};

export type ApiKey = {
  id: ID;
  name: string;
  type: 'public' | 'secret';
  prefix: string;
  scopes: string[];
  last_used_at: ISODate | null;
  created_at: ISODate;
  revoked_at: ISODate | null;
};

export type SessionInfo = {
  id: ID;
  device: string;
  ip: string;
  created_at: ISODate;
  last_used_at: ISODate;
  current: boolean;
};

/* ---------- customers ---------- */
export type Channel =
  'web' | 'mobile' | 'whatsapp' | 'telegram' | 'messenger' | 'instagram' | 'sms' | 'email';

export type Contact = {
  id: ID;
  name: string;
  email: string | null;
  phone: string | null;
  external_id: string | null;
  identities: { channel: Channel; external_id: string }[];
  attributes: Record<string, string | number | boolean>;
  tags: string[];
  conversations_count: number;
  tickets_count: number;
  first_seen_at: ISODate;
  last_seen_at: ISODate;
};

export type Conversation = {
  id: ID;
  contact_id: ID;
  contact_name: string;
  channel: Channel;
  status: 'open' | 'pending' | 'resolved' | 'closed' | 'snoozed';
  mode: 'ai' | 'human' | 'copilot';
  agent_id: ID | null;
  agent_name: string | null;
  assigned_user_id: ID | null;
  ticket_id: ID | null;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  tags: string[];
  unread_count: number;
  last_message: string;
  last_message_at: ISODate;
  created_at: ISODate;
};

export type Message = {
  id: ID;
  conversation_id: ID;
  client_msg_id: string | null;
  seq: number;
  sender_type: 'visitor' | 'ai' | 'human' | 'system';
  sender_id: ID | null;
  content_type: 'text' | 'image' | 'file' | 'audio' | 'note';
  text: string;
  status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed';
  source: 'cloud' | 'on_device';
  created_at: ISODate;
};

export type Ticket = {
  id: ID;
  number: number;
  subject: string;
  description: string;
  status: 'open' | 'pending' | 'on_hold' | 'resolved' | 'closed';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  category: string | null;
  contact_id: ID;
  contact_name: string;
  conversation_id: ID | null;
  assignee_id: ID | null;
  assignee_name: string | null;
  created_by: 'ai' | 'human' | 'rule' | 'form' | 'email' | 'api';
  tags: string[];
  sla_due_at: ISODate | null;
  sla_breached: boolean;
  created_at: ISODate;
  resolved_at: ISODate | null;
};

/* ---------- AI ---------- */
export type Agent = {
  id: ID;
  name: string;
  type: 'triage' | 'support' | 'payment' | 'sales' | 'onboarding' | 'custom';
  status: 'draft' | 'active' | 'disabled';
  version: number;
  tone: 'friendly' | 'formal' | 'concise' | 'playful' | 'empathetic';
  response_delay: 'instant' | 'fixed' | 'human_like';
  languages: string[];
  model: string;
  knowledge_base_ids: ID[];
  tools: string[];
  fallback_agent_id: ID | null;
  updated_at: ISODate;
};

export type KnowledgeBase = {
  id: ID;
  name: string;
  sources_count: number;
  chunks_count: number;
  status: 'ready' | 'indexing' | 'failed';
  offline_safe: boolean;
  updated_at: ISODate;
};

/* ---------- channels and integrations ---------- */
export type ChannelConnection = {
  id: ID;
  type: Channel;
  name: string;
  status: 'connecting' | 'active' | 'error' | 'disconnected' | 'pending_approval';
  default_agent_id: ID | null;
  last_event_at: ISODate | null;
  last_error: string | null;
  created_at: ISODate;
};

export type Webhook = {
  id: ID;
  url: string;
  events: string[];
  active: boolean;
  secret_last4: string;
  failure_count: number;
  last_delivery_at: ISODate | null;
  created_at: ISODate;
};

/* ---------- analytics and billing ---------- */
export type OverviewStats = {
  range: '24h' | '7d' | '14d' | '30d';
  conversations: number;
  first_response_seconds: number | null;
  ai_resolution_rate: number | null;
  handoff_rate: number | null;
  csat: number | null;
  open_tickets: number;
  daily: { date: string; conversations: number }[];
  by_channel: { channel: Channel; count: number }[];
};

export type BillingInfo = {
  plan: Tenant['plan'];
  seats_used: number;
  seats_limit: number;
  messages_used: number;
  messages_limit: number;
  ai_tokens_used: number;
  ai_tokens_limit: number;
  renews_at: ISODate | null;
  /** Paid extras on top of the free platform. */
  add_ons: { id: string; name: string; quantity: number; unit_price: number; currency: string }[];
};

/* ---------- API envelopes ---------- */
export type ListResponse<T> = { data: T[]; next_cursor: string | null; has_more: boolean };
export type ApiErrorBody = {
  error: { code: string; message: string; details?: unknown; request_id?: string };
};
