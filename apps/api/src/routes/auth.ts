import type { FastifyInstance, FastifyPluginAsync, FastifyReply } from 'fastify';
import { eq } from 'drizzle-orm';
import { auth, userExists } from '../auth.js';
import { db } from '../db/index.js';
import { verifications } from '../db/schema.js';
import { createPendingUser } from '../services/accounts.js';
import { withEmailDelivery } from '../utils/email.js';
import { ApiError } from '../utils/apiError.js';
import { verifyMagicToken } from '../utils/magic-link.js';

type AuthPayload = {
  token?: string;
  user?: { id: string; email: string; name: string };
  message?: string;
};

type AuthCall = {
  status: number;
  data: AuthPayload;
  setCookies: string[];
};

function baseUrl(): string {
  return (process.env.BETTER_AUTH_URL ?? `http://localhost:${process.env.PORT ?? 4000}`).replace(
    /\/$/,
    ''
  );
}

async function callAuth(path: string, body?: unknown, headers?: Headers): Promise<AuthCall> {
  const requestHeaders = new Headers(headers);
  requestHeaders.set('content-type', 'application/json');
  const res = await auth.handler(
    new Request(`${baseUrl()}/v1/auth${path}`, {
      method: 'POST',
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  );
  const data = (await res.json().catch(() => ({}))) as AuthPayload;
  return { status: res.status, data, setCookies: res.headers.getSetCookie() };
}

function forwardCookies(reply: FastifyReply, cookies: string[]) {
  if (cookies.length) reply.header('set-cookie', cookies);
}

async function signIn(email: string, otp: string, reply: FastifyReply) {
  const pending = await db.query.verifications.findFirst({
    where: (row, { eq: whereEq }) => whereEq(row.identifier, `signup:${email}`),
  });
  let extra: { name?: string; tenantName?: string } = {};
  if (pending) {
    try {
      extra = JSON.parse(pending.value) as { name?: string; tenantName?: string };
    } catch {
      extra = {};
    }
  }

  const result = await callAuth('/sign-in/email-otp', {
    email,
    otp,
    ...(extra.name ? { name: extra.name } : {}),
    ...(extra.tenantName ? { tenantName: extra.tenantName } : {}),
  });
  forwardCookies(reply, result.setCookies);

  if (result.status >= 400 || !result.data.token) {
    return {
      status: result.status,
      body: { error: { code: 'invalid_code', message: 'Invalid or expired code' } },
    };
  }
  if (pending) {
    await db.delete(verifications).where(eq(verifications.id, pending.id));
  }
  return {
    status: 200,
    body: {
      access_token: result.data.token,
      expires_in: 60 * 60 * 24 * 7,
      user: result.data.user,
      is_new_user: Boolean(pending),
    },
  };
}

export const authRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  app.post('/v1/auth/otp/request', async (request, reply) => {
    const body = request.body as {
      email?: string;
      purpose?: 'login' | 'register';
      name?: string;
      tenant_name?: string;
    };
    const email = (body.email ?? '').trim().toLowerCase();
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return reply
        .code(422)
        .send({ error: { code: 'invalid_email', message: 'A valid email is required' } });
    }

    if (body.purpose === 'register') {
      await db.delete(verifications).where(eq(verifications.identifier, `signup:${email}`));
      if (!(await userExists(email))) {
        await createPendingUser({
          email,
          name: body.name,
          tenantName: body.tenant_name,
        });
        await db.insert(verifications).values({
          identifier: `signup:${email}`,
          value: JSON.stringify({
            name: (body.name ?? '').trim(),
            tenantName: (body.tenant_name ?? '').trim(),
          }),
          expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        });
      }
    }

    const result = await withEmailDelivery(() =>
      callAuth('/email-otp/send-verification-otp', { email, type: 'sign-in' })
    );
    forwardCookies(reply, result.setCookies);
    if (result.status >= 400 && result.status !== 429)
      throw new ApiError('Could not request an email code. Please try again.', 502);
    if (result.status === 429) {
      return reply.code(429).send({
        error: {
          code: 'too_many_requests',
          message: 'Please wait before requesting another code',
        },
      });
    }
    return { sent: true, expires_in: 300, resend_in: 60 };
  });

  app.post('/v1/auth/otp/verify', async (request, reply) => {
    const body = request.body as { email?: string; code?: string };
    const email = (body.email ?? '').trim().toLowerCase();
    const code = (body.code ?? '').trim();
    if (!email || !code) {
      return reply
        .code(422)
        .send({ error: { code: 'invalid_request', message: 'Email and code are required' } });
    }
    const result = await signIn(email, code, reply);
    return reply.code(result.status).send(result.body);
  });

  const verifyMagic = async (token: string, reply: FastifyReply) => {
    try {
      const { email, otp } = verifyMagicToken(token);
      const result = await signIn(email, otp, reply);
      return reply.code(result.status).send(result.body);
    } catch {
      return reply
        .code(401)
        .send({ error: { code: 'invalid_token', message: 'This link is invalid or expired' } });
    }
  };

  app.post('/v1/auth/magic-link/verify', async (request, reply) => {
    const token = (request.body as { token?: string }).token ?? '';
    return verifyMagic(token, reply);
  });

  app.get('/v1/auth/magic-link/verify', async (request, reply) => {
    const token = (request.query as { token?: string }).token ?? '';
    return verifyMagic(token, reply);
  });

  const providers = new Set(['google', 'github']);
  app.get('/v1/auth/oauth/:provider/authorize', async (request, reply) => {
    const { provider } = request.params as { provider: string };
    const redirectUri =
      (request.query as { redirect_uri?: string }).redirect_uri ??
      'http://localhost:3000/auth/callback';
    if (!providers.has(provider)) {
      return reply
        .code(404)
        .send({ error: { code: 'unknown_provider', message: 'Unsupported provider' } });
    }
    const authorization_url = `${baseUrl()}/v1/auth/sign-in/social?provider=${provider}&callbackURL=${encodeURIComponent(redirectUri)}`;
    return { authorization_url, state: '', code_verifier: '' };
  });

  app.post('/v1/auth/logout', async (request, reply) => {
    const headers = new Headers();
    for (const [key, value] of Object.entries(request.headers)) {
      if (value === undefined) continue;
      if (Array.isArray(value)) value.forEach((v) => headers.append(key, v));
      else headers.set(key, value);
    }
    await auth.api.signOut({ headers });
    reply.header('set-cookie', '');
    return { ok: true };
  });
};
