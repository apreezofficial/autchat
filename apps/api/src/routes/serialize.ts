import type { accounts, devices, memberships, sessions, tenants, users } from '../db/schema.js';

type User = typeof users.$inferSelect;
type Tenant = typeof tenants.$inferSelect;
type Session = typeof sessions.$inferSelect;
type Membership = typeof memberships.$inferSelect;
type Device = typeof devices.$inferSelect;
type Account = typeof accounts.$inferSelect;

export const serializeUser = (user: User) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  avatar_url: user.image,
  email_verified: user.emailVerified,
  mfa_enabled: false,
  locale: user.locale,
  created_at: user.createdAt.toISOString(),
});

export const serializeTenant = (tenant: Tenant) => ({
  id: tenant.id,
  name: tenant.name,
  slug: tenant.slug ?? tenant.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  plan: tenant.plan,
  onboarded: tenant.onboarded,
  website: tenant.website,
  timezone: tenant.timezone,
  locale: tenant.locale,
  retention_days: tenant.retentionDays,
  mfa_required: tenant.mfaRequired,
  allowed_domains: tenant.allowedDomains,
  created_at: tenant.createdAt.toISOString(),
});

export const serializeSession = (session: Session, current: boolean) => ({
  id: session.id,
  device: session.userAgent ?? 'Unknown device',
  ip: session.ipAddress ?? '',
  created_at: session.createdAt.toISOString(),
  last_used_at: session.updatedAt.toISOString(),
  current,
});

export const serializeMember = (membership: Membership, user: User) => ({
  id: membership.id,
  user_id: user.id,
  name: user.name,
  email: user.email,
  role: membership.role,
  status: membership.status,
  skills: membership.skills,
  last_active_at: user.updatedAt.toISOString(),
  created_at: membership.createdAt.toISOString(),
});

export const serializeDevice = (device: Device) => ({
  id: device.id,
  platform: device.platform,
  created_at: device.createdAt.toISOString(),
});

export const serializeOAuthAccount = (account: Account) => ({
  id: account.id,
  provider: account.providerId,
});
