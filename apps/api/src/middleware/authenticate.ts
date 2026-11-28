import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { fromNodeHeaders } from 'better-auth/node';
import { auth } from '../auth.js';
import { db } from '../db/index.js';
import { and, eq, isNull, or, lt } from 'drizzle-orm';
import { apiKeys, memberships } from '../db/schema.js';
import { hashApiKey } from '../routes/api-keys.js';
import { ApiError } from '../utils/apiError.js';

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  tenantId: string | null;
  role: string | null;
  apiKey?: boolean;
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
  let windowStart = Date.now();
  const attempts = new Map<string, number>();
  app.decorate('authenticate', async (request, reply) => {
    const token = request.headers.authorization?.match(/^Bearer +(.+)$/i)?.[1];
    if (token?.startsWith('sk_test_') || token?.startsWith('sk_live_')) {
      const now = Date.now();
      if (now - windowStart >= 60_000) {
        windowStart = now;
        attempts.clear();
      }
      const count = attempts.get(request.ip) ?? 0;
      if (count >= 120 || (!count && attempts.size >= 4096)) {
        reply.header(
          'Retry-After',
          String(Math.max(1, Math.ceil((windowStart + 60_000 - now) / 1000)))
        );
        throw new ApiError('API key rate limit exceeded', 429);
      }
      attempts.set(request.ip, count + 1);
      const key = /^sk_(test|live)_[A-Za-z0-9_-]{43}$/.test(token)
        ? await db.query.apiKeys.findFirst({
            where: and(eq(apiKeys.secretHash, hashApiKey(token)), isNull(apiKeys.revokedAt)),
          })
        : null;
      if (!key) {
        reply.header('WWW-Authenticate', 'Bearer');
        throw new ApiError('Invalid or revoked API key', 401);
      }
      const requested = request.headers['x-autchat-tenant'];
      if (requested !== undefined && requested !== key.tenantId)
        throw new ApiError('Workspace access denied', 403);
      // Keys access workspace chat resources, never session or administration routes.
      if (
        request.method !== 'GET' ||
        !/^\/v1\/(conversations|tickets|contacts)(?:\/|$)/.test(request.url.split('?')[0])
      ) {
        throw new ApiError('This endpoint requires a user session', 403);
      }
      await db
        .update(apiKeys)
        .set({ lastUsedAt: new Date(now) })
        .where(
          and(
            eq(apiKeys.id, key.id),
            isNull(apiKeys.revokedAt),
            or(isNull(apiKeys.lastUsedAt), lt(apiKeys.lastUsedAt, new Date(now - 60_000)))
          )
        );
      request.user = {
        id: key.id,
        email: '',
        name: key.name,
        tenantId: key.tenantId,
        role: 'agent',
        apiKey: true,
      };
      return;
    }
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
