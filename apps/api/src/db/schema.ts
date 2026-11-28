import { sql } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

const id = () =>
  text('id')
    .primaryKey()
    .$defaultFn(() => randomUUID());
const createdAt = () => timestamp('createdAt', { mode: 'date' }).notNull().defaultNow();
const updatedAt = () => timestamp('updatedAt', { mode: 'date' }).notNull().defaultNow();

export const users = pgTable('users', {
  id: id(),
  name: text('name').notNull().default(''),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  // Better Auth's user model always defines this field, even when password
  // sign-in is disabled. It stays NULL for OTP/OAuth-only accounts.
  password: text('password'),
  image: text('image'),
  locale: text('locale').notNull().default('en'),
  // Collected on the register screen, used to create the tenant on first sign-in.
  tenantName: text('tenantName'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const sessions = pgTable(
  'sessions',
  {
    id: id(),
    token: text('token').notNull().unique(),
    expiresAt: timestamp('expiresAt', { mode: 'date' }).notNull(),
    ipAddress: text('ipAddress'),
    userAgent: text('userAgent'),
    userId: text('userId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => ({ userIdIdx: index('sessions_userId_idx').on(table.userId) })
);

export const accounts = pgTable(
  'accounts',
  {
    id: id(),
    accountId: text('accountId').notNull(),
    providerId: text('providerId').notNull(),
    issuer: text('issuer'),
    accessToken: text('accessToken'),
    password: text('password'),
    refreshToken: text('refreshToken'),
    accessTokenExpiresAt: timestamp('accessTokenExpiresAt', { mode: 'date' }),
    refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt', { mode: 'date' }),
    scope: text('scope'),
    idToken: text('idToken'),
    userId: text('userId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => ({ userIdIdx: index('accounts_userId_idx').on(table.userId) })
);

export const verifications = pgTable(
  'verifications',
  {
    id: id(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expiresAt', { mode: 'date' }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => ({ identifierIdx: index('verifications_identifier_idx').on(table.identifier) })
);

export const tenants = pgTable('tenants', {
  id: id(),
  name: text('name').notNull(),
  slug: text('slug'),
  plan: text('plan').notNull().default('free'),
  website: text('website'),
  timezone: text('timezone').notNull().default('UTC'),
  locale: text('locale').notNull().default('en'),
  retentionDays: integer('retentionDays').notNull().default(365),
  mfaRequired: boolean('mfaRequired').notNull().default(false),
  onboarded: boolean('onboarded').notNull().default(false),
  allowedDomains: jsonb('allowedDomains').$type<string[]>().notNull().default([]),
  /** Workspace preferences: ticket settings and similar. */
  settings: jsonb('settings').$type<Record<string, unknown>>().notNull().default({}),
  ownerId: text('ownerId')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const memberships = pgTable(
  'memberships',
  {
    id: id(),
    tenantId: text('tenantId')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    userId: text('userId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    role: text('role').notNull().default('owner'),
    status: text('status').notNull().default('active'),
    availability: text('availability').notNull().default('offline'),
    skills: jsonb('skills').$type<string[]>().notNull().default([]),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => ({
    tenantUserUnique: uniqueIndex('memberships_tenant_user_unique').on(
      table.tenantId,
      table.userId
    ),
  })
);

export const invitations = pgTable(
  'invitations',
  {
    id: id(),
    tenantId: text('tenantId')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    email: text('email').notNull(),
    role: text('role').notNull().default('agent'),
    tokenHash: text('tokenHash').notNull(),
    expiresAt: timestamp('expiresAt', { mode: 'date' }).notNull(),
    status: text('status').notNull().default('pending'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => ({ tenantIdx: index('invitations_tenant_idx').on(table.tenantId) })
);

export const devices = pgTable(
  'devices',
  {
    id: id(),
    userId: text('userId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    platform: text('platform').notNull(),
    pushToken: text('pushToken'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => ({ userIdIdx: index('devices_userId_idx').on(table.userId) })
);

export const widgetSettings = pgTable('widgetSettings', {
  tenantId: text('tenantId')
    .primaryKey()
    .references(() => tenants.id, { onDelete: 'cascade' }),
  settings: jsonb('settings').$type<Record<string, unknown>>().notNull().default({}),
  updatedAt: updatedAt(),
});

// Tenant-scoped chat resources share a storage envelope while their public
// contracts are validated by the routes. This keeps the initial API migration
// small without mixing data between workspaces.
export const chatRecords = pgTable(
  'chat_records',
  {
    id: id(),
    tenantId: text('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    kind: text('kind').notNull(),
    data: jsonb('data').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => ({
    tenantKindIdx: index('chat_records_tenant_kind_idx').on(
      table.tenantId,
      table.kind,
      table.createdAt
    ),
  })
);

export const chatCounters = pgTable('chat_counters', {
  tenantId: text('tenant_id')
    .primaryKey()
    .references(() => tenants.id, { onDelete: 'cascade' }),
  nextTicketNumber: integer('next_ticket_number').notNull().default(1),
});

export const chatMessages = pgTable(
  'chat_messages',
  {
    id: id(),
    tenantId: text('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    conversationId: text('conversation_id')
      .notNull()
      .references(() => chatRecords.id, { onDelete: 'cascade' }),
    clientMsgId: text('client_msg_id'),
    seq: integer('seq').notNull(),
    senderType: text('sender_type').notNull(),
    senderId: text('sender_id'),
    contentType: text('content_type').notNull().default('text'),
    text: text('text').notNull(),
    status: text('status').notNull().default('sent'),
    source: text('source').notNull().default('cloud'),
    createdAt: createdAt(),
  },
  (table) => ({
    seqUnique: uniqueIndex('chat_messages_conversation_seq_unique').on(
      table.conversationId,
      table.seq
    ),
    clientUnique: uniqueIndex('chat_messages_client_unique').on(
      table.conversationId,
      table.clientMsgId
    ),
  })
);

export const chatEvents = pgTable(
  'chat_events',
  {
    id: id(),
    tenantId: text('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    type: text('type').notNull(),
    data: jsonb('data').$type<Record<string, unknown>>().notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    index('chat_events_tenant_type_record_idx').on(
      table.tenantId,
      table.type,
      sql`(${table.data}->>'id')`
    ),
  ]
);

export const chatWebhookDeliveries = pgTable(
  'chat_webhook_deliveries',
  {
    id: id(),
    tenantId: text('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    webhookId: text('webhook_id')
      .notNull()
      .references(() => chatRecords.id, { onDelete: 'cascade' }),
    eventId: text('event_id')
      .notNull()
      .references(() => chatEvents.id, { onDelete: 'cascade' }),
    status: text('status').notNull().default('pending'),
    attempts: integer('attempts').notNull().default(0),
    nextAttemptAt: timestamp('next_attempt_at', { mode: 'date' }).notNull().defaultNow(),
    lastResponse: text('last_response'),
  },
  (table) => ({
    dueIdx: index('chat_webhook_deliveries_due_idx').on(table.status, table.nextAttemptAt),
  })
);

export const workspaceResources = pgTable(
  'workspaceResources',
  {
    id: id(),
    tenantId: text('tenantId')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    kind: text('kind').notNull(),
    data: jsonb('data').$type<Record<string, unknown>>().notNull(),
    createdAt: createdAt(),
  },
  (table) => [index('workspace_resources_tenant_kind_idx').on(table.tenantId, table.kind)]
);

/** Paid add-ons a workspace has switched on (live agents, premium features). */
export const addOnItems = pgTable(
  'add_on_items',
  {
    id: id(),
    tenantId: text('tenantId')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    addOnId: text('addOnId').notNull(),
    quantity: integer('quantity').notNull().default(1),
    unitPriceCents: integer('unitPriceCents').notNull().default(0),
    currency: text('currency').notNull().default('USD'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => ({
    tenantAddOnUnique: uniqueIndex('add_on_items_tenant_addon_unique').on(
      table.tenantId,
      table.addOnId
    ),
  })
);

export const apiKeys = pgTable(
  'api_keys',
  {
    id: id(),
    tenantId: text('tenantId')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    prefix: text('prefix').notNull(),
    secretHash: text('secret_hash').notNull().unique(),
    lastUsedAt: timestamp('last_used_at', { mode: 'date' }),
    revokedAt: timestamp('revoked_at', { mode: 'date' }),
    createdAt: createdAt(),
  },
  (table) => [index('api_keys_tenant_idx').on(table.tenantId)]
);
