import Fastify, { type FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import { auth } from './auth.js';
import { decorateAuthenticate } from './middleware/authenticate.js';
import { authRoutes } from './routes/auth.js';
import { meRoutes } from './routes/me.js';

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({ logger: true });

  await app.register(cors, {
    origin: (process.env.CORS_ORIGIN ?? 'http://localhost:3000').split(','),
    credentials: true,
    exposedHeaders: ['set-auth-token', 'set-auth-jwt'],
  });

  decorateAuthenticate(app);

  app.get('/health', async () => ({ status: 'ok', uptime: process.uptime() }));
  app.get('/v1/health', async () => ({ status: 'ok', uptime: process.uptime() }));

  // Native Better Auth routes (social login, session, OTP endpoints...).
  // Fastify has already consumed the body, so pass a standard web Request.
  app.all('/v1/auth/*', async (request, reply) => {
    reply.hijack();
    const headers = new Headers();
    for (const [key, value] of Object.entries(request.headers)) {
      if (value === undefined) continue;
      if (Array.isArray(value)) value.forEach((v) => headers.append(key, v));
      else headers.set(key, value);
    }
    if (request.ip && !headers.has('x-forwarded-for')) headers.set('x-forwarded-for', request.ip);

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

    reply.raw.statusCode = res.status;
    for (const [key, value] of res.headers.entries()) {
      if (key.toLowerCase() === 'set-cookie') continue;
      reply.raw.setHeader(key, value);
    }
    const setCookies = res.headers.getSetCookie();
    if (setCookies.length) reply.raw.setHeader('set-cookie', setCookies);
    reply.raw.end(await res.text());
  });

  // Contract endpoints the web client already uses.
  await app.register(authRoutes);
  await app.register(meRoutes);

  return app;
}
