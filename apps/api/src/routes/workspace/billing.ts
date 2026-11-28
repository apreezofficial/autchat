import { createHourlyCheckout } from '../bachs.js';
import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { and, count, eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { addOnItems, chatRecords, invitations, memberships } from '../../db/schema.js';
import { ApiError } from '../../utils/apiError.js';
import { requireActiveMembership, requireAdmin, tenantId } from '../chat/core.js';

/** Prices in cents. Placeholders until pricing is final; keep in sync with apps/web/lib/pricing.ts. */
export const CATALOG = [
  {
    id: 'live',
    name: 'Live agents',
    unit: 'hour',
    cents: 100,
    kind: 'metered',
    blurb: 'Trained people answer chats on your behalf, billed per hour.',
  },
  {
    id: 'offline',
    name: 'Offline mode and on-device AI',
    unit: 'month',
    cents: 1500,
    kind: 'flat',
    blurb: 'Mobile chat keeps working with no signal.',
  },
  {
    id: 'sso',
    name: 'Single sign-on',
    unit: 'month',
    cents: 2500,
    kind: 'flat',
    blurb: 'SAML or OIDC sign-in for your team.',
  },
  {
    id: 'audit',
    name: 'Audit logs and long retention',
    unit: 'month',
    cents: 1000,
    kind: 'flat',
    blurb: 'Searchable record of sensitive actions.',
  },
  {
    id: 'analytics',
    name: 'Advanced analytics and exports',
    unit: 'month',
    cents: 1200,
    kind: 'flat',
    blurb: 'Per-agent reports and CSV export.',
  },
  {
    id: 'brand',
    name: 'Remove “Powered by autchat”',
    unit: 'month',
    cents: 800,
    kind: 'flat',
    blurb: 'Only your brand in the widget and emails.',
  },
  {
    id: 'priority',
    name: 'Priority support',
    unit: 'month',
    cents: 2000,
    kind: 'flat',
    blurb: 'Faster replies from our team.',
  },
] as const;

const ROLES = ['owner', 'admin', 'agent', 'viewer'] as const;

export const billingRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  async function summary(tenant: string) {
    const [seats] = await db
      .select({ n: count() })
      .from(memberships)
      .where(and(eq(memberships.tenantId, tenant), eq(memberships.status, 'active')));
    const [convs] = await db
      .select({ n: count() })
      .from(chatRecords)
      .where(and(eq(chatRecords.tenantId, tenant), eq(chatRecords.kind, 'conversations')));
    const items = await db.select().from(addOnItems).where(eq(addOnItems.tenantId, tenant));
    const monthly = items.reduce((sum, i) => sum + i.quantity * i.unitPriceCents, 0);
    return {
      plan: 'free',
      seats_used: seats?.n ?? 0,
      seats_limit: null,
      conversations_total: convs?.n ?? 0,
      add_ons: items.map((i) => ({
        id: i.addOnId,
        name: CATALOG.find((c) => c.id === i.addOnId)?.name ?? i.addOnId,
        quantity: i.quantity,
        unit_price: i.unitPriceCents / 100,
        currency: i.currency,
      })),
      estimated_monthly: monthly / 100,
      currency: 'USD',
      renews_at: null,
    };
  }

  app.get('/v1/billing', { onRequest: [app.authenticate] }, async (request) => {
    await requireActiveMembership(request);
    return summary(tenantId(request));
  });
  app.get('/v1/usage', { onRequest: [app.authenticate] }, async (request) => {
    await requireActiveMembership(request);
    return summary(tenantId(request));
  });

  app.get('/v1/billing/add-ons', { onRequest: [app.authenticate] }, async (request) => {
    await requireActiveMembership(request);
    const tenant = tenantId(request);
    const active = new Set(
      (await db.select().from(addOnItems).where(eq(addOnItems.tenantId, tenant))).map(
        (i) => i.addOnId
      )
    );
    return {
      data: CATALOG.map((c) => ({
        ...c,
        price: c.cents / 100,
        currency: 'USD',
        active: active.has(c.id),
      })),
      next_cursor: null,
      has_more: false,
    };
  });

  app.post('/v1/billing/add-ons', { onRequest: [app.authenticate] }, async (request) => {
    await requireActiveMembership(request);
    requireAdmin(request);
    const { add_on_id, quantity = 1 } = (request.body ?? {}) as {
      add_on_id?: unknown;
      quantity?: unknown;
    };
    const item = CATALOG.find((product) => product.id === add_on_id);
    if (!item) throw new ApiError('Unknown add-on', 422);
    if (item.id !== 'live') throw new ApiError('Subscription checkout is unavailable', 503);
    if (
      typeof quantity !== 'number' ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 2000
    )
      throw new ApiError('Choose between 1 and 2000 hours', 422);
    return createHourlyCheckout(tenantId(request), quantity, item.cents);
  });

  app.delete('/v1/billing/add-ons/:id', { onRequest: [app.authenticate] }, async (request) => {
    await requireActiveMembership(request);
    requireAdmin(request);
    const tenant = tenantId(request);
    const { id } = request.params as { id: string };
    if (id === 'live') throw new ApiError('Purchased live agent hours cannot be removed here', 409);
    await db
      .delete(addOnItems)
      .where(and(eq(addOnItems.tenantId, tenant), eq(addOnItems.addOnId, id)));
    return summary(tenant);
  });

  // Team: change a member's role or skills. Owners are never demoted here.
  app.patch('/v1/members/:id', { onRequest: [app.authenticate] }, async (request) => {
    await requireActiveMembership(request);
    requireAdmin(request);
    const tenant = tenantId(request);
    const { id } = request.params as { id: string };
    const body = (request.body ?? {}) as { role?: unknown; skills?: unknown };
    const [target] = await db
      .select()
      .from(memberships)
      .where(and(eq(memberships.id, id), eq(memberships.tenantId, tenant)))
      .limit(1);
    if (!target) throw new ApiError('Member not found', 404, 'NOT_FOUND');
    if (target.role === 'owner' && body.role !== undefined && body.role !== 'owner')
      throw new ApiError('The owner role cannot be changed here', 403, 'FORBIDDEN');
    if (body.role !== undefined && !ROLES.includes(body.role as (typeof ROLES)[number]))
      throw new ApiError('Unknown role', 422, 'VALIDATION_FAILED');
    const skills = Array.isArray(body.skills)
      ? body.skills.filter((s) => typeof s === 'string').slice(0, 20)
      : undefined;
    await db
      .update(memberships)
      .set({
        ...(body.role !== undefined ? { role: body.role as string } : {}),
        ...(skills !== undefined ? { skills } : {}),
        updatedAt: new Date(),
      })
      .where(eq(memberships.id, id));
    return { id, role: body.role ?? target.role, skills: skills ?? target.skills };
  });

  // Revoke a pending invitation so its link stops working.
  app.delete('/v1/invitations/:id', { onRequest: [app.authenticate] }, async (request) => {
    await requireActiveMembership(request);
    requireAdmin(request);
    const { id } = request.params as { id: string };
    await db
      .update(invitations)
      .set({ status: 'revoked', updatedAt: new Date() })
      .where(and(eq(invitations.id, id), eq(invitations.tenantId, tenantId(request))));
    return { id, status: 'revoked' };
  });
};
