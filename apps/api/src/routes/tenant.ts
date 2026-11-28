import { createHash, randomBytes } from 'node:crypto';
import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { and, eq, gt } from 'drizzle-orm';
import { db } from '../db/index.js';
import {
  invitations,
  memberships,
  tenants,
  users,
  widgetSettings,
  workspaceResources,
} from '../db/schema.js';
import { ApiError } from '../utils/apiError.js';
import { sendInvitationEmail } from '../utils/email.js';
import { serializeMember, serializeTenant } from './serialize.js';

const list = <T>(data: T[]) => ({ data, next_cursor: null, has_more: false });

const TENANT_FIELDS: Record<string, string> = {
  name: 'name',
  onboarded: 'onboarded',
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

  const admin = (request: { user?: { role?: string | null } }) => {
    if (!['owner', 'admin'].includes(request.user?.role ?? ''))
      throw new ApiError('Workspace administrator required', 403);
  };

  for (const kind of ['agents', 'channels', 'knowledge-bases']) {
    app.post(`/v1/${kind}`, { onRequest: [app.authenticate] }, async (request, reply) => {
      admin(request);
      const data = (request.body ?? {}) as Record<string, unknown>;
      if (typeof data.name !== 'string' || !data.name.trim())
        throw new ApiError('Name is required', 422);
      const [row] = await db
        .insert(workspaceResources)
        .values({ tenantId: tenantId(request), kind, data })
        .returning();
      return reply
        .code(201)
        .send({ ...row.data, id: row.id, created_at: row.createdAt.toISOString() });
    });
    app.get(`/v1/${kind}`, { onRequest: [app.authenticate] }, async (request) => {
      const rows = await db
        .select()
        .from(workspaceResources)
        .where(
          and(eq(workspaceResources.tenantId, tenantId(request)), eq(workspaceResources.kind, kind))
        );
      return list(
        rows.map((row) => ({ ...row.data, id: row.id, created_at: row.createdAt.toISOString() }))
      );
    });
  }

  app.post(
    '/v1/knowledge-bases/:id/sources/url',
    { onRequest: [app.authenticate] },
    async (request, reply) => {
      admin(request);
      const { id } = request.params as { id: string };
      const { url } = (request.body ?? {}) as { url?: string };
      let source: URL;
      try {
        source = new URL(url ?? '');
      } catch {
        throw new ApiError('Website URL is required', 422);
      }
      if (!['http:', 'https:'].includes(source.protocol))
        throw new ApiError('Use an HTTP or HTTPS URL', 422);
      const tenant = tenantId(request);
      const parent = await db.query.workspaceResources.findFirst({
        where: and(
          eq(workspaceResources.id, id),
          eq(workspaceResources.tenantId, tenant),
          eq(workspaceResources.kind, 'knowledge-bases')
        ),
      });
      if (!parent) throw new ApiError('Knowledge base not found', 404);
      const [row] = await db
        .insert(workspaceResources)
        .values({
          tenantId: tenant,
          kind: 'knowledge-sources',
          data: { knowledge_base_id: id, url: source.href, status: 'pending' },
        })
        .returning();
      return reply.code(202).send({ id: row.id, ...row.data });
    }
  );

  app.get('/v1/widget-settings/install', { onRequest: [app.authenticate] }, async (request) => {
    const id = tenantId(request);
    return { public_key: `pk_${id.replaceAll('-', '')}`, detected: false };
  });

  app.get('/v1/tenant', { onRequest: [app.authenticate] }, async (request) => {
    const tenant = await db.query.tenants.findFirst({
      where: (row, { eq: whereEq }) => whereEq(row.id, tenantId(request)),
    });
    if (!tenant) throw new ApiError('Tenant not found', 404, 'NOT_FOUND');
    return serializeTenant(tenant);
  });

  app.patch('/v1/tenant', { onRequest: [app.authenticate] }, async (request) => {
    const body = (request.body ?? {}) as Record<string, unknown>;
    admin(request);
    if ('onboarded' in body && typeof body.onboarded !== 'boolean')
      throw new ApiError('onboarded must be boolean', 422);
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
    admin(request);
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

  app.post('/v1/invitations', { onRequest: [app.authenticate] }, async (request, reply) => {
    admin(request);
    const body = (request.body ?? {}) as { email?: string; role?: string; message?: string };
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
      throw new ApiError('A valid email is required', 422);
    if (body.role && !['agent', 'admin', 'viewer'].includes(body.role))
      throw new ApiError('Invalid invitation role', 422);
    const tenant = tenantId(request);
    const existing = await db.query.invitations.findFirst({
      where: and(
        eq(invitations.email, email),
        eq(invitations.tenantId, tenant),
        eq(invitations.status, 'pending'),
        gt(invitations.expiresAt, new Date())
      ),
    });
    if (existing) return invitationShape(existing);
    if (
      body.message !== undefined &&
      (typeof body.message !== 'string' || body.message.length > 4000)
    ) {
      throw new ApiError('Invitation note must be at most 4000 characters', 422);
    }
    const workspace = await db.query.tenants.findFirst({ where: eq(tenants.id, tenant) });
    if (!workspace) throw new ApiError('Workspace not found', 404);
    const [row] = await db
      .insert(invitations)
      .values({
        tenantId: tenant,
        email,
        role: body.role ?? 'agent',
        tokenHash: createHash('sha256').update(randomBytes(32)).digest('hex'),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      })
      .returning();
    try {
      await sendInvitationEmail({
        id: row.id,
        to: email,
        workspace: workspace.name,
        inviter: request.user!.name,
        inviterEmail: request.user!.email,
        note: body.message?.trim(),
      });
    } catch (error) {
      await db.delete(invitations).where(eq(invitations.id, row.id));
      throw error;
    }
    return reply.code(201).send(invitationShape(row));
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
    admin(request);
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
