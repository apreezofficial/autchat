import type { FastifyInstance } from 'fastify';
import { fromNodeHeaders } from 'better-auth/node';
import { Server } from 'socket.io';
import { and, eq, gt, sql } from 'drizzle-orm';
import { auth } from '../../auth.js';
import { db } from '../../db/index.js';
import { chatEvents } from '../../db/schema.js';

let io: Server | undefined;

/** Socket.IO endpoint: /v1/realtime. Browser clients authenticate with the session cookie. */
export function attachChatRealtime(app: FastifyInstance): void {
  io = new Server(app.server, {
    path: '/v1/realtime',
    cors: {
      origin: (process.env.CORS_ORIGIN ?? 'http://localhost:3000').split(','),
      credentials: true,
    },
  });
  io.use(async (socket, next) => {
    try {
      const session = await auth.api.getSession({
        headers: fromNodeHeaders(socket.handshake.headers),
      });
      if (!session?.user?.id) return next(new Error('Authentication required'));
      const membership = await db.query.memberships.findFirst({
        where: (row, { eq }) => eq(row.userId, session.user.id),
        columns: { tenantId: true, status: true },
      });
      if (!membership?.tenantId || membership.status !== 'active')
        return next(new Error('Workspace access required'));
      socket.data.tenantId = membership.tenantId;
      next();
    } catch {
      next(new Error('Authentication required'));
    }
  });
  io.on('connection', (socket) => {
    socket.join(`tenant:${socket.data.tenantId}`);
    socket.on(
      'events:catchup',
      async (input: unknown, acknowledge?: (events: unknown[]) => void) => {
        if (typeof acknowledge !== 'function') return;
        const values = input && typeof input === 'object' ? (input as Record<string, unknown>) : {};
        const since = typeof values.since === 'string' ? new Date(values.since) : new Date(0);
        if (Number.isNaN(since.getTime())) return acknowledge([]);
        try {
          let after = gt(chatEvents.createdAt, since);
          if (typeof values.after_id === 'string') {
            const [cursor] = await db
              .select({ id: chatEvents.id, createdAt: chatEvents.createdAt })
              .from(chatEvents)
              .where(
                and(
                  eq(chatEvents.id, values.after_id),
                  eq(chatEvents.tenantId, socket.data.tenantId)
                )
              )
              .limit(1);
            if (!cursor) return acknowledge([]);
            after = sql`(${chatEvents.createdAt}, ${chatEvents.id}) > (${cursor.createdAt}, ${cursor.id})`;
          }
          const events = await db
            .select()
            .from(chatEvents)
            .where(and(eq(chatEvents.tenantId, socket.data.tenantId), after))
            .orderBy(chatEvents.createdAt, chatEvents.id)
            .limit(100);
          acknowledge(
            events.map((event) => ({
              id: event.id,
              type: event.type,
              data: event.data,
              created_at: event.createdAt.toISOString(),
            }))
          );
        } catch {
          acknowledge([]);
        }
      }
    );
  });
  app.addHook('onClose', async () => {
    if (io) await new Promise<void>((resolve) => io!.close(() => resolve()));
    io = undefined;
  });
}

export function emitChatEvent(
  tenantId: string,
  event: { id: string; type: string; data: Record<string, unknown>; created_at: string }
): void {
  io?.to(`tenant:${tenantId}`).emit('event', event);
}
