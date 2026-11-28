import { createHash, randomUUID } from 'node:crypto';
import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { and, eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { invitations, memberships, tenants, users, widgetSettings } from '../db/schema.js';
import { ApiError } from '../utils/apiError.js';
import { serializeMember, serializeTenant } from './serialize.js';

const list = <T>(data: T[]) => ({ data, next_cursor: null, has_more: false });

const TENANT_FIELDS: Record<string, string> = {
  name: 'name',
  slug: 'slug',
  website: 'website',
  timezone: 'timezone',
  locale: 'locale',
  retention_days: 'retentionDays',
  mfa_required: 'mfaRequired',
  allowed_domains: 'allowedDomains',
};

export const tenantRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  const tenantId = (request: { user?: { tenantId?: string | null } }): string => {
    const id = request.user?.tenantId;
    if (!id) throw new ApiError('No tenant for this account', 403, 'FORBIDDEN');
    return id;
  };

  app.get('/v1/tenant', { onRequest: [app.authenticate] }, async (request) => {
    const tenant = await db.query.tenants.findFirst({
      where: (row, { eq: whereEq }) => whereEq(row.id, tenantId(request)),
    });
    if (!tenant) throw new ApiError('Tenant not found', 404, 'NOT_FOUND');
    return serializeTenant(tenant);
  });

  app.patch('/v1/tenant', { onRequest: [app.authenticate] }, async (request) => {
    const body = (request.body ?? {}) as Record<string, unknown>;
    const patch: Record<string, unknown> = { updatedAt: new Date() };
    for (const [key, value] of Object.entries(body)) {
      const column = TENANT_FIELDS[key];
      if (column && value !== undefined) patch[column] = value;
    }
    const [tenant] = await db
      .update(tenants)
      .set(patch)
      .where(eq(tenants.id, tenantId(request)))
      .returning();
    if (!tenant) throw new ApiError('Tenant not found', 404, 'NOT_FOUND');
    return serializeTenant(tenant);
  });

  app.get('/v1/members', { onRequest: [app.authenticate] }, async (request) => {
    const rows = await db
      .select({ membership: memberships, user: users })
      .from(memberships)
      .innerJoin(users, eq(memberships.userId, users.id))
      .where(eq(memberships.tenantId, tenantId(request)));
    return list(rows.map((row) => serializeMember(row.membership, row.user)));
  });

  app.delete('/v1/members/:id', { onRequest: [app.authenticate] }, async (request) => {
    const { id } = request.params as { id: string };
    const rows = await db
      .delete(memberships)
      .where(and(eq(memberships.id, id), eq(memberships.tenantId, tenantId(request))))
      .returning({ id: memberships.id });
    if (!rows.length) throw new ApiError('Member not found', 404, 'NOT_FOUND');
    return { id };
  });

  const invitationShape = (row: typeof invitations.$inferSelect) => ({
    id: row.id,
    user_id: null,
    name: null,
    email: row.email,
    role: row.role,
    status: row.status === 'pending' ? 'invited' : row.status,
    skills: [],
    last_active_at: null,
    created_at: row.createdAt.toISOString(),
  });

  app.post('/v1/invitations', { onRequest: [app.authenticate] }, async (request) => {
    const body = request.body as { email?: string; role?: string };
    const email = (body.email ?? '').trim().toLowerCase();
    if (!email) throw new ApiError('Email is required', 422, 'VALIDATION_ERROR');
    const [row] = await db
      .insert(invitations)
      .values({
        tenantId: tenantId(request),
        email,
        role: body.role ?? 'agent',
        tokenHash: createHash('sha256').update(randomUUID()).digest('hex'),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      })
      .returning();
    return invitationShape(row);
  });

  app.get('/v1/invitations', { onRequest: [app.authenticate] }, async (request) => {
    const rows = await db.query.invitations.findMany({
      where: (row, { eq: whereEq }) => whereEq(row.tenantId, tenantId(request)),
    });
    return list(rows.map(invitationShape));
  });

  app.get('/v1/widget-settings', { onRequest: [app.authenticate] }, async (request) => {
    const row = await db.query.widgetSettings.findFirst({
      where: (table, { eq: whereEq }) => whereEq(table.tenantId, tenantId(request)),
    });
    return row?.settings ?? {};
  });

  app.put('/v1/widget-settings', { onRequest: [app.authenticate] }, async (request) => {
    const settings = (request.body ?? {}) as Record<string, unknown>;
    const id = tenantId(request);
    const [row] = await db
      .insert(widgetSettings)
      .values({ tenantId: id, settings })
      .onConflictDoUpdate({
        target: widgetSettings.tenantId,
        set: { settings, updatedAt: new Date() },
      })
      .returning();
    return row.settings;
  });
};
