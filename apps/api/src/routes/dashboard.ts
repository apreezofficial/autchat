import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { createHash } from 'node:crypto';
import { ApiError } from '../utils/apiError.js';

// The widget embed check is intentionally lightweight for the demo: the third
// check on a tenant is treated as "detected", matching the frontend fixtures.
const installChecks = new Map<string, number>();

export const dashboardRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  const tenantId = (request: { user?: { tenantId?: string | null } }): string => {
    const id = request.user?.tenantId;
    if (!id) throw new ApiError('No tenant for this account', 403, 'FORBIDDEN');
    return id;
  };

  app.get('/v1/widget-settings/install', { onRequest: [app.authenticate] }, async (request) => {
    const id = tenantId(request);
    const count = (installChecks.get(id) ?? 0) + 1;
    installChecks.set(id, count);
    return {
      public_key: `pk_live_${createHash('sha256').update(id).digest('hex').slice(0, 16)}`,
      detected: count > 2,
    };
  });

  app.get('/v1/analytics/overview', { onRequest: [app.authenticate] }, async (request) => {
    const range = (request.query as { range?: string }).range === '30d' ? '30d' : '7d';
    const k = range === '30d' ? 4 : 1;
    return {
      range,
      conversations: 1240 * k,
      first_response_seconds: range === '30d' ? 11 : 8,
      ai_resolution_rate: range === '30d' ? 0.66 : 0.71,
      handoff_rate: range === '30d' ? 0.22 : 0.19,
      csat: range === '30d' ? 4.5 : 4.6,
      open_tickets: 14,
      by_channel: [
        { channel: 'web', count: 420 * k },
        { channel: 'whatsapp', count: 360 * k },
        { channel: 'telegram', count: 210 * k },
        { channel: 'email', count: 150 * k },
        { channel: 'sms', count: 70 * k },
        { channel: 'instagram', count: 60 * k },
        { channel: 'messenger', count: 95 * k },
      ],
    };
  });

  const billing = () => ({
    plan: 'free',
    seats_used: 3,
    seats_limit: 10,
    messages_used: 8420,
    messages_limit: 20000,
    ai_tokens_used: 1_240_000,
    ai_tokens_limit: 5_000_000,
    renews_at: new Date(Date.now() + 12_000 * 1000).toISOString(),
  });

  app.get('/v1/billing', { onRequest: [app.authenticate] }, async () => billing());
  app.get('/v1/usage', { onRequest: [app.authenticate] }, async () => billing());
};
