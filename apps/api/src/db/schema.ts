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
