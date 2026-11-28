import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { fromNodeHeaders } from 'better-auth/node';
import { auth } from '../auth.js';
import { db } from '../db/index.js';
import { memberships } from '../db/schema.js';

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  tenantId: string | null;
  role: string | null;
};

declare module 'fastify' {
  interface FastifyRequest {
    user?: AuthUser;
  }
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

export function decorateAuthenticate(app: FastifyInstance): void {
  app.decorate('authenticate', async (request, reply) => {
    try {
      const session = await auth.api.getSession({ headers: fromNodeHeaders(request.headers) });
      const user = session?.user;
      if (!user?.id) throw new Error('no session');

      const membership = await db.query.memberships.findFirst({
        where: (row, { eq }) => eq(row.userId, user.id),
        columns: { tenantId: true, role: true },
      });

      request.user = {
        id: user.id,
        email: user.email,
        name: user.name || user.email.split('@')[0],
        tenantId: membership?.tenantId ?? null,
        role: membership?.role ?? null,
      };
      return;
    } catch {
      // Never leak auth internals.
    }
    reply.header('WWW-Authenticate', 'Bearer');
    reply.code(401).send({ error: { code: 'unauthorized', message: 'Authentication required' } });
  });
}
