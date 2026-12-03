import { bachsRoutes } from './routes/bachs.js';
import Fastify, { type FastifyError, type FastifyInstance } from 'fastify';
import cors, { type FastifyCorsOptionsDelegate } from '@fastify/cors';
import { auth } from './auth.js';
import { decorateAuthenticate } from './middleware/authenticate.js';
import { apiKeyRoutes } from './routes/api-keys.js';
import { liveAgentRoutes } from './routes/live-agents.js';
import { authRoutes } from './routes/auth.js';
import { dashboardRoutes } from './routes/dashboard.js';
import { meRoutes } from './routes/me.js';
import { pushRoutes } from './routes/push.js';
import { tenantRoutes } from './routes/tenant.js';
import { chatRoutes } from './routes/chat/index.js';
import { chatMessageRoutes } from './routes/chat/messages.js';
import { chatWidgetRoutes } from './routes/chat/widget.js';
import { chatWebhookRoutes } from './routes/webhooks/index.js';
import { ticketSettingsRoutes } from './routes/workspace/ticket-settings.js';
import { billingRoutes } from './routes/workspace/billing.js';
import { engageRoutes } from './routes/workspace/engage.js';
import { docsAiRoutes } from './routes/docs-ai.js';
import { attachChatRealtime } from './routes/chat/realtime.js';
import { startWebhookWorker } from './webhooks/delivery.js';
import { ApiError, codeForStatus } from './utils/apiError.js';
import { authHeaders } from './utils/auth-headers.js';

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({ logger: true });

  // Two CORS policies:
  // - The chat widget and the docs assistant are called from customers' own websites, so any site may call
  //   them. They use a public key and a visitor token in headers, never cookies, so this is safe.
  //   (A workspace can still limit its widget to certain domains in its settings.)
  // - Everything else (dashboard, auth, API keys) is limited to the origins in CORS_ORIGIN, with cookies.
  const allowedOrigins = (process.env.CORS_ORIGIN ?? 'http://localhost:3000')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  const openRoutes = /^\/v1\/(widget\/|docs\/ask)/;
  const corsPolicy: FastifyCorsOptionsDelegate = (request, callback) => {
    const path = request.url.split('?')[0];
    if (openRoutes.test(path))
      return callback(null, { origin: true, credentials: false, maxAge: 86400 });
    callback(null, {
      origin: allowedOrigins,
      credentials: true,
      exposedHeaders: ['set-auth-token', 'set-auth-jwt'],
    });
  };
  await app.register(cors, () => corsPolicy);

  decorateAuthenticate(app);

  app.addHook('onRequest', async (_request, reply) => {
    reply.header('X-Request-Id', _request.id);
  });

  // Every unexpected failure becomes { error: { code, message, request_id } }.
  // ApiError messages are client-safe; unexpected 5xx errors are always masked.
  app.setErrorHandler((error, request, reply) => {
    const err = error as FastifyError;
    const apiError = error instanceof ApiError ? error : null;
    const statusCode = apiError?.statusCode ?? err.statusCode ?? 500;
    const message = apiError
      ? apiError.message
      : statusCode >= 500
        ? 'Internal server error'
        : err.message;
    const code = apiError?.code ?? codeForStatus(statusCode);

    if (statusCode >= 500) {
      const cause = err.cause as { code?: unknown } | undefined;
      request.log.error(
        {
          errorName: err.name,
          code,
          causeCode: typeof cause?.code === 'string' ? cause.code : undefined,
          route: request.routeOptions.url,
          method: request.method,
        },
        'Request error'
      );
    }

    return reply.code(statusCode).send({
      error: {
        code,
        message,
        ...(apiError?.details !== undefined ? { details: apiError.details } : {}),
        request_id: request.id,
      },
    });
  });

  app.setNotFoundHandler((request, reply) => {
    return reply.code(404).send({
      error: {
        code: 'NOT_FOUND',
        message: `Not found - ${request.method} ${request.url}`,
        request_id: request.id,
      },
    });
  });

  app.get('/health', async () => ({ status: 'ok', uptime: process.uptime() }));
  app.get('/v1/health', async () => ({ status: 'ok', uptime: process.uptime() }));

  // Native Better Auth routes (social login, session, OTP endpoints...).
  // Fastify has already consumed the body, so pass a standard web Request.
  app.all('/v1/auth/*', async (request, reply) => {
    const headers = authHeaders(request);

    const res = await auth.handler(
      new Request(`${request.protocol}://${request.host}${request.url}`, {
        method: request.method,
        headers,
        body:
          request.body === undefined
            ? undefined
            : typeof request.body === 'string'
              ? request.body
              : JSON.stringify(request.body),
      })
    );

    // Preserve Fastify's CORS and request headers on Better Auth responses.
    reply.code(res.status);
    for (const [key, value] of res.headers.entries()) {
      if (key.toLowerCase() === 'set-cookie') continue;
      reply.header(key, value);
    }
    const setCookies = res.headers.getSetCookie();
    if (setCookies.length) reply.header('set-cookie', setCookies);
    return reply.send(Buffer.from(await res.arrayBuffer()));
  });

  // Contract endpoints the web client already uses.
  await app.register(authRoutes);
  await app.register(apiKeyRoutes);
  await app.register(liveAgentRoutes);
  await app.register(meRoutes);
  await app.register(tenantRoutes);
  await app.register(dashboardRoutes);
  await app.register(pushRoutes);
  await app.register(chatRoutes);
  await app.register(chatMessageRoutes);
  await app.register(chatWidgetRoutes);
  await app.register(chatWebhookRoutes);
  await app.register(ticketSettingsRoutes);
  await app.register(billingRoutes);
  await app.register(engageRoutes);
  await app.register(docsAiRoutes);
  await app.register(bachsRoutes);
  attachChatRealtime(app);
  startWebhookWorker(app);

  return app;
}
