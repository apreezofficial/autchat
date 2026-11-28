import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import Fastify from 'fastify';
import { eq } from 'drizzle-orm';
import { db, disconnectDatabase } from '../db/index.js';
import { chatEvents, chatMessages, chatRecords, tenants, users } from '../db/schema.js';
import { dashboardRoutes } from '../routes/dashboard.js';

test(
  'analytics reports observed workspace metrics',
  { skip: !process.env.CHAT_TEST_DATABASE_URL },
  async () => {
    const database = process.env.CHAT_TEST_DATABASE_URL!;
    assert.equal(process.env.DATABASE_URL, database);
    assert.match(new URL(database).pathname, /test/);
    const app = Fastify();
    const user = randomUUID(),
      tenant = randomUUID(),
      another = randomUUID();
    const first = randomUUID(),
      second = randomUUID();
    app.decorate('authenticate', async (request) => {
      request.user = { id: user, name: 'Example', email: '', tenantId: tenant, role: 'owner' };
    });
    await app.register(dashboardRoutes);
    try {
      await db.insert(users).values({ id: user, email: `${user}@example.test` });
      await db.insert(tenants).values([
        { id: tenant, name: 'Analytics', ownerId: user },
        { id: another, name: 'Other', ownerId: user },
      ]);
      const load = async () => {
        const response = await app.inject('/v1/analytics/overview?range=24h');
        assert.equal(response.statusCode, 200, response.body);
        return response.json();
      };
      const empty = await load();
      assert.equal(empty.conversations, 0);
      assert.equal(empty.first_response_seconds, null);
      assert.equal(empty.csat, null);
      const createdAt = new Date(Date.now() - 600_000);
      await db.insert(chatRecords).values([
        {
          id: first,
          tenantId: tenant,
          kind: 'conversations',
          data: { status: 'closed', channel: 'web' },
          createdAt,
        },
        {
          id: second,
          tenantId: tenant,
          kind: 'conversations',
          data: { status: 'resolved', channel: 'web' },
          createdAt,
        },
        {
          tenantId: another,
          kind: 'conversations',
          data: { status: 'closed', channel: 'sms' },
          createdAt,
        },
        { tenantId: tenant, kind: 'tickets', data: { status: 'open' }, createdAt },
        { tenantId: tenant, kind: 'feedback', data: { rating: 4 }, createdAt },
      ]);
      await db.insert(chatMessages).values([
        {
          tenantId: tenant,
          conversationId: first,
          senderType: 'ai',
          seq: 1,
          text: 'Hello',
          createdAt: new Date(+createdAt + 10_000),
        },
        {
          tenantId: tenant,
          conversationId: second,
          senderType: 'human',
          seq: 1,
          text: 'Hello',
          createdAt: new Date(+createdAt + 30_000),
        },
      ]);
      await db
        .insert(chatEvents)
        .values({ tenantId: tenant, type: 'conversation.takeover', data: { id: second } });
      const metrics = await load();
      assert.equal(metrics.conversations, 2);
      assert.equal(metrics.first_response_seconds, 20);
      assert.equal(metrics.ai_resolution_rate, 0.5);
      assert.equal(metrics.handoff_rate, 0.5);
      assert.equal(metrics.open_tickets, 1);
      assert.equal(metrics.csat, 4);
      assert.deepEqual(metrics.by_channel, [{ channel: 'web', count: 2 }]);
      assert.equal(metrics.daily[0].conversations, 2);
    } finally {
      await app.close();
      await db.delete(users).where(eq(users.id, user));
      await disconnectDatabase();
    }
  }
);
