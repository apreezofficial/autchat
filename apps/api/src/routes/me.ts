import { supportedPushEndpoint } from '../services/push.js';
import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { and, eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { devices, sessions, users } from '../db/schema.js';
import { ApiError } from '../utils/apiError.js';
import { serializeDevice, serializeSession, serializeUser } from './serialize.js';

export const meRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  app.get('/v1/me', { onRequest: [app.authenticate] }, async (request) => {
    const user = await db.query.users.findFirst({
      where: (row, { eq: whereEq }) => whereEq(row.id, request.user!.id),
    });
    if (!user) throw new ApiError('User not found', 404, 'NOT_FOUND');
    return serializeUser(user);
  });

  app.patch('/v1/me', { onRequest: [app.authenticate] }, async (request) => {
    const body = (request.body ?? {}) as { name?: string; locale?: string };
    const patch: Record<string, unknown> = { updatedAt: new Date() };
    if (typeof body.name === 'string' && body.name.trim()) patch.name = body.name.trim();
    if (typeof body.locale === 'string' && body.locale.trim()) patch.locale = body.locale;
    const [user] = await db
      .update(users)
      .set(patch)
      .where(eq(users.id, request.user!.id))
      .returning();
    return serializeUser(user);
  });

  app.get('/v1/me/sessions', { onRequest: [app.authenticate] }, async (request) => {
    const rows = await db.query.sessions.findMany({
      where: (row, { eq: whereEq }) => whereEq(row.userId, request.user!.id),
    });
    const token = request.headers.authorization?.replace(/^Bearer\s+/i, '') ?? '';
    return {
      data: rows.map((row) => serializeSession(row, Boolean(token) && row.token === token)),
      next_cursor: null,
      has_more: false,
    };
  });

  app.delete('/v1/me/sessions/:id', { onRequest: [app.authenticate] }, async (request) => {
    const { id } = request.params as { id: string };
    const rows = await db
      .delete(sessions)
      .where(and(eq(sessions.id, id), eq(sessions.userId, request.user!.id)))
      .returning({ id: sessions.id });
    if (!rows.length) throw new ApiError('Session not found', 404, 'NOT_FOUND');
    return { id };
  });

  app.post('/v1/me/devices', { onRequest: [app.authenticate] }, async (request) => {
    const body = request.body as { platform?: string; subscription?: unknown };
    if (!body.platform) throw new ApiError('Platform is required', 422, 'VALIDATION_ERROR');
    const subscription = body.subscription as
      { endpoint?: string; keys?: { p256dh?: string; auth?: string } } | undefined;
    if (
      body.platform === 'web' &&
      (!subscription ||
        typeof subscription.endpoint !== 'string' ||
        !supportedPushEndpoint(subscription.endpoint) ||
        !subscription.keys?.p256dh ||
        !subscription.keys?.auth)
    ) {
      throw new ApiError('A valid browser push subscription is required', 422);
    }
    const [row] = await db
      .insert(devices)
      .values({
        userId: request.user!.id,
        platform: body.platform,
        pushToken: body.subscription ? JSON.stringify(body.subscription) : null,
      })
      .returning();
    return serializeDevice(row);
  });

  app.delete('/v1/me/devices/current', { onRequest: [app.authenticate] }, async (request) => {
    const platform = (request.body as { platform?: string } | undefined)?.platform ?? 'web';
    await db
      .delete(devices)
      .where(and(eq(devices.userId, request.user!.id), eq(devices.platform, platform)));
    return { ok: true };
  });
};
