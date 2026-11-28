import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { eq } from 'drizzle-orm';
import Fastify from 'fastify';
import { db, disconnectDatabase } from '../db/index.js';
import { memberships, tenants, users } from '../db/schema.js';
import { chatRoutes } from '../routes/chat/index.js';
import { tenantRoutes } from '../routes/tenant.js';

test(
  'onboarding persists workspace settings, resources, and invitations',
  {
    skip: !process.env.DATABASE_URL,
  },
  async () => {
    const previousMode = process.env.NODE_ENV;
    const previousKey = process.env.SENDBYTE_API_KEY;
    process.env.NODE_ENV = 'development';
    delete process.env.SENDBYTE_API_KEY;
    const app = Fastify();
    const id = randomUUID();
    let tenantId: string | null = null;
    let role = 'owner';

    app.decorate('authenticate', async (request) => {
      request.user = { id, email: `${id}@example.test`, name: 'Test', tenantId, role };
    });
    await app.register(tenantRoutes);
    await app.register(chatRoutes);

    async function request(
      method: 'GET' | 'POST' | 'PATCH' | 'PUT',
      url: string,
      payload?: object,
      status = 200
    ) {
      const result = await app.inject({ method, url: `/v1${url}`, payload });
      assert.equal(result.statusCode, status, result.body);
      return result.json();
    }

    try {
      await db.insert(users).values({ id, email: `${id}@example.test`, name: 'Test' });
      const [tenant] = await db.insert(tenants).values({ name: 'Test', ownerId: id }).returning();
      tenantId = tenant.id;
      await db.insert(memberships).values({ tenantId, userId: id, role: 'owner' });
      await request('PATCH', '/tenant', { name: 'Support', website: 'https://example.test' });
      const knowledge = await request('POST', '/knowledge-bases', { name: 'Website' }, 201);
      await request(
        'POST',
        `/knowledge-bases/${knowledge.id}/sources/url`,
        { url: 'https://example.test' },
        202
      );
      await request('POST', '/ai-assistants', { name: 'Support', type: 'support' }, 201);
      await request('POST', '/channels', { name: 'Telegram', type: 'telegram' }, 201);
      const invite = await request(
        'POST',
        '/invitations',
        { email: 'invite@example.test', role: 'admin' },
        201
      );
      const duplicate = await request('POST', '/invitations', {
        email: 'invite@example.test',
        role: 'admin',
      });
      assert.equal(duplicate.id, invite.id);
      assert.equal((await request('GET', '/invitations')).data[0].status, 'invited');
      await request('PUT', '/widget-settings', { greeting: 'Hello' });
      assert.equal((await request('GET', '/widget-settings')).greeting, 'Hello');
      assert.match((await request('GET', '/widget-settings/install')).public_key, /^pk_/);
      await request('PATCH', '/tenant', { onboarded: true });
      assert.equal((await request('GET', '/tenant')).onboarded, true);
      assert.equal((await request('GET', '/ai-assistants')).data[0].name, 'Support');

      const [other] = await db.insert(tenants).values({ name: 'Other', ownerId: id }).returning();
      tenantId = other.id;
      await db.insert(memberships).values({ tenantId, userId: id, role: 'owner' });
      await request(
        'POST',
        `/knowledge-bases/${knowledge.id}/sources/url`,
        { url: 'https://example.test' },
        404
      );
      role = 'viewer';
      await request('POST', '/ai-assistants', { name: 'No access' }, 403);
    } finally {
      await app.close();
      await db.delete(users).where(eq(users.id, id));
      await disconnectDatabase();
      if (previousMode === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = previousMode;
      if (previousKey !== undefined) process.env.SENDBYTE_API_KEY = previousKey;
    }
  }
);
