import { createHash, randomBytes } from 'node:crypto';
import { and, desc, eq, isNull } from 'drizzle-orm';
import type { FastifyPluginAsync, FastifyRequest } from 'fastify';
import { db } from '../db/index.js';
import { apiKeys } from '../db/schema.js';
import { ApiError } from '../utils/apiError.js';

export const hashApiKey = (key: string) => createHash('sha256').update(key).digest('hex');

function workspaceAdmin(request: FastifyRequest) {
  const user = request.user;
  if (!user?.tenantId || !['owner', 'admin'].includes(user.role ?? '')) {
    throw new ApiError('Workspace administrator required', 403);
  }
  return user.tenantId;
}

function publicKey(row: typeof apiKeys.$inferSelect) {
  return {
    id: row.id,
    name: row.name,
    prefix: row.prefix,
    type: 'secret',
    last_used_at: row.lastUsedAt?.toISOString() ?? null,
    revoked_at: row.revokedAt?.toISOString() ?? null,
    created_at: row.createdAt.toISOString(),
  };
}

export const apiKeyRoutes: FastifyPluginAsync = async (app) => {
  app.get('/v1/api-keys', { onRequest: [app.authenticate] }, async (request) => {
    const rows = await db
      .select()
      .from(apiKeys)
      .where(and(eq(apiKeys.tenantId, workspaceAdmin(request)), isNull(apiKeys.revokedAt)))
      .orderBy(desc(apiKeys.createdAt));
    return { data: rows.map(publicKey), next_cursor: null, has_more: false };
  });

  app.post('/v1/api-keys', { onRequest: [app.authenticate] }, async (request, reply) => {
    const tenantId = workspaceAdmin(request);
    const { name, mode } = (request.body ?? {}) as { name?: unknown; mode?: unknown };
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 120)
      throw new ApiError('Name must be 1 to 120 characters', 422);
    if (mode !== 'test' && mode !== 'live') throw new ApiError('Choose test or live mode', 422);
    const secret = `sk_${mode}_${randomBytes(32).toString('base64url')}`;
    const [row] = await db
      .insert(apiKeys)
      .values({
        tenantId,
        name: name.trim(),
        prefix: secret.slice(0, 15),
        secretHash: hashApiKey(secret),
      })
      .returning();
    return reply.code(201).send({ ...publicKey(row), secret });
  });

  app.delete('/v1/api-keys/:id', { onRequest: [app.authenticate] }, async (request) => {
    const tenantId = workspaceAdmin(request);
    const { id } = request.params as { id: string };
    const [row] = await db
      .update(apiKeys)
      .set({ revokedAt: new Date() })
      .where(and(eq(apiKeys.id, id), eq(apiKeys.tenantId, tenantId), isNull(apiKeys.revokedAt)))
      .returning({ id: apiKeys.id });
    if (!row) throw new ApiError('API key not found', 404);
    return row;
  });
};
