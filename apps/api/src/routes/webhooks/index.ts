import { createHash, randomBytes } from 'node:crypto';
import type { FastifyPluginAsync } from 'fastify';
import { and, eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { chatWebhookDeliveries } from '../../db/schema.js';
import { ApiError } from '../../utils/apiError.js';
import { encryptWebhookSecret } from '../../webhooks/delivery.js';
import { notifyWebhookQueued } from '../../webhooks/notify.js';
import {
  bodySchema,
  createRecord,
  deleteRecord,
  findRecord,
  getRecords,
  list,
  object,
  paramsSchema,
  patchRecord,
  publicRecord,
  requireActiveMembership,
  requireAdmin,
  tenantId,
  text,
} from '../chat/core.js';

export function webhookUrl(value: unknown): string {
  let url: URL;
  try {
    url = new URL(text(value));
  } catch {
    throw new ApiError('Invalid webhook URL', 422);
  }
  const host = url.hostname.toLowerCase();
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    /^\d+\.\d+\.\d+\.\d+$/.test(host) ||
    host.includes(':')
  )
    throw new ApiError('Webhook URL must be a public HTTPS hostname', 422);
  return url.toString();
}

function events(value: unknown): string[] {
  if (
    !Array.isArray(value) ||
    value.length === 0 ||
    !value.every((e) => typeof e === 'string' && /^[a-z][a-z0-9_.-]{2,80}$/.test(e))
  )
    throw new ApiError('events must be a nonempty array of event names', 422);
  return [...new Set(value)];
}

export const chatWebhookRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', requireActiveMembership);
  app.get(
    '/v1/webhooks',
    {
      onRequest: [app.authenticate],
      schema: {
        querystring: {
          type: 'object',
          properties: {
            q: { type: 'string' },
            cursor: { type: 'string' },
            limit: { type: 'integer', minimum: 1, maximum: 100 },
          },
        },
      },
    },
    async (request) => {
      const q = request.query as { q?: string; cursor?: string; limit?: number };
      return getRecords(tenantId(request), 'webhooks', q.q, q.cursor, q.limit);
    }
  );
  app.get(
    '/v1/webhooks/:id',
    { onRequest: [app.authenticate], schema: { params: paramsSchema } },
    async (request) =>
      publicRecord(
        await findRecord(tenantId(request), 'webhooks', (request.params as { id: string }).id)
      )
  );
  app.post(
    '/v1/webhooks',
    { onRequest: [app.authenticate], schema: { body: bodySchema(['url']) } },
    async (request, reply) => {
      requireAdmin(request);
      const body = object(request.body);
      const key = `whsec_${randomBytes(24).toString('base64url')}`;
      const row = await createRecord(tenantId(request), 'webhooks', 'whk', {
        url: webhookUrl(body.url),
        events: events(body.events),
        active: true,
        secret_last4: key.slice(-4),
        secret_hash: createHash('sha256').update(key).digest('hex'),
        secret_encrypted: encryptWebhookSecret(key),
        failure_count: 0,
        last_delivery_at: null,
      });
      reply.code(201);
      return { ...publicRecord(row), secret: key };
    }
  );
  app.patch(
    '/v1/webhooks/:id',
    { onRequest: [app.authenticate], schema: { params: paramsSchema, body: bodySchema() } },
    async (request) => {
      requireAdmin(request);
      const row = await findRecord(
        tenantId(request),
        'webhooks',
        (request.params as { id: string }).id
      );
      const body = object(request.body);
      const patch: Record<string, unknown> = {};
      if (body.url !== undefined) patch.url = webhookUrl(body.url);
      if (body.events !== undefined) patch.events = events(body.events);
      if (body.active !== undefined) {
        if (typeof body.active !== 'boolean') throw new ApiError('active must be a boolean', 422);
        patch.active = body.active;
      }
      return publicRecord(await patchRecord(row, patch));
    }
  );
  app.delete(
    '/v1/webhooks/:id',
    { onRequest: [app.authenticate], schema: { params: paramsSchema } },
    async (request) => {
      requireAdmin(request);
      return deleteRecord(
        await findRecord(tenantId(request), 'webhooks', (request.params as { id: string }).id)
      );
    }
  );
  app.get(
    '/v1/webhooks/:id/deliveries',
    { onRequest: [app.authenticate], schema: { params: paramsSchema } },
    async (request) => {
      const tenant = tenantId(request);
      const hook = await findRecord(tenant, 'webhooks', (request.params as { id: string }).id);
      const rows = await db
        .select()
        .from(chatWebhookDeliveries)
        .where(
          and(
            eq(chatWebhookDeliveries.tenantId, tenant),
            eq(chatWebhookDeliveries.webhookId, hook.id)
          )
        )
        .limit(100);
      return list(
        rows.map((row) => ({
          id: row.id,
          event_id: row.eventId,
          status: row.status,
          attempts: row.attempts,
          next_attempt_at: row.nextAttemptAt.toISOString(),
          last_response: row.lastResponse,
        }))
      );
    }
  );
  app.post(
    '/v1/webhooks/:id/deliveries/:deliveryId/retry',
    {
      onRequest: [app.authenticate],
      schema: {
        params: {
          type: 'object',
          required: ['id', 'deliveryId'],
          properties: { id: { type: 'string' }, deliveryId: { type: 'string' } },
        },
        body: bodySchema(),
      },
    },
    async (request) => {
      requireAdmin(request);
      const tenant = tenantId(request);
      const { id, deliveryId } = request.params as { id: string; deliveryId: string };
      await findRecord(tenant, 'webhooks', id);
      const [row] = await db
        .update(chatWebhookDeliveries)
        .set({ status: 'pending', nextAttemptAt: new Date() })
        .where(
          and(
            eq(chatWebhookDeliveries.id, deliveryId),
            eq(chatWebhookDeliveries.webhookId, id),
            eq(chatWebhookDeliveries.tenantId, tenant)
          )
        )
        .returning();
      if (!row) throw new ApiError('Delivery not found', 404);
      notifyWebhookQueued();
      return { ok: true };
    }
  );
};
