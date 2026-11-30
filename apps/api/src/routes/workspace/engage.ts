import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { and, desc, eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { chatRecords } from '../../db/schema.js';
import { ApiError } from '../../utils/apiError.js';
import {
  bodySchema,
  createRecord,
  deleteRecord,
  findRecord,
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

// Dashboard side of the widget's "What's new" and "Ideas" tabs.
export const engageRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  app.addHook('preHandler', requireActiveMembership);
  const auth = { onRequest: [app.authenticate] };

  app.get('/v1/updates', auth, async (request) => {
    const rows = await db
      .select()
      .from(chatRecords)
      .where(
        and(eq(chatRecords.tenantId, tenantId(request)), eq(chatRecords.kind, 'widget-updates'))
      )
      .orderBy(desc(chatRecords.createdAt))
      .limit(100);
    return list(rows.map(publicRecord));
  });

  app.post(
    '/v1/updates',
    { ...auth, schema: { body: bodySchema(['title', 'body']) } },
    async (request, reply) => {
      requireAdmin(request);
      const body = object(request.body);
      const title = text(body.title).slice(0, 120);
      const content = text(body.body).slice(0, 2000);
      if (title.length < 2 || content.length < 2)
        throw new ApiError('Add a title and a short description', 422, 'VALIDATION_FAILED');
      const row = await createRecord(tenantId(request), 'widget-updates', 'upd', {
        title,
        body: content,
        tag: text(body.tag).slice(0, 30) || 'update',
        reactions: {},
      });
      reply.code(201);
      return publicRecord(row);
    }
  );

  app.delete('/v1/updates/:id', { ...auth, schema: { params: paramsSchema } }, async (request) => {
    requireAdmin(request);
    return deleteRecord(
      await findRecord(tenantId(request), 'widget-updates', (request.params as { id: string }).id)
    );
  });

  app.get('/v1/feedback', auth, async (request) => {
    const rows = await db
      .select()
      .from(chatRecords)
      .where(and(eq(chatRecords.tenantId, tenantId(request)), eq(chatRecords.kind, 'feedback')))
      .orderBy(desc(chatRecords.createdAt))
      .limit(200);
    return list(rows.map(publicRecord).sort((a, b) => Number(b.votes ?? 0) - Number(a.votes ?? 0)));
  });

  app.patch(
    '/v1/feedback/:id',
    { ...auth, schema: { params: paramsSchema, body: bodySchema() } },
    async (request) => {
      requireAdmin(request);
      const status = text(object(request.body).status);
      if (!['open', 'planned', 'shipped'].includes(status))
        throw new ApiError('Status must be open, planned or shipped', 422, 'VALIDATION_FAILED');
      const row = await findRecord(
        tenantId(request),
        'feedback',
        (request.params as { id: string }).id
      );
      return publicRecord(await patchRecord(row, { status }));
    }
  );

  app.delete('/v1/feedback/:id', { ...auth, schema: { params: paramsSchema } }, async (request) => {
    requireAdmin(request);
    return deleteRecord(
      await findRecord(tenantId(request), 'feedback', (request.params as { id: string }).id)
    );
  });
};
