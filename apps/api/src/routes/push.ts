import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { devices } from '../db/schema.js';
import { hasVapidKeys, sendWebPush } from '../services/push.js';
import { ApiError } from '../utils/apiError.js';

export const pushRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  app.post('/v1/push/test', { onRequest: [app.authenticate] }, async (request) => {
    const rows = await db.query.devices.findMany({
      where: (row, { eq: whereEq }) => whereEq(row.userId, request.user!.id),
    });
    if (!rows.length) throw new ApiError('No devices registered', 404, 'NOT_FOUND');
    if (!hasVapidKeys()) {
      throw new ApiError('Web push is not configured', 503, 'PUSH_NOT_CONFIGURED');
    }

    let sent = 0;
    for (const device of rows) {
      const result = await sendWebPush(device.pushToken, {
        title: 'Autchat',
        body: 'This is how new customer messages will appear.',
        url: '/dashboard/inbox',
        tag: 'autchat-test',
      });
      if (result.ok) sent++;
      if (result.expired) {
        await db.delete(devices).where(eq(devices.id, device.id));
      }
    }
    return { sent, devices: rows.length };
  });
};
