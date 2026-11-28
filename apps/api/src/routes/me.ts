import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { tenants } from '../db/schema.js';

export const meRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  app.get('/v1/me', { onRequest: [app.authenticate] }, async (request) => {
    const user = request.user!;
    const tenant = user.tenantId
      ? await db.query.tenants.findFirst({
          where: eq(tenants.id, user.tenantId),
          columns: { id: true, name: true },
        })
      : null;

    return {
      user: { id: user.id, email: user.email, name: user.name },
      tenant,
      role: user.role,
    };
  });
};
