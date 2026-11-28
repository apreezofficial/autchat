import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import Fastify from 'fastify';
import { eq } from 'drizzle-orm';
import { db, disconnectDatabase } from '../db/index.js';
import { memberships, tenants, users } from '../db/schema.js';
import { chatRoutes } from '../routes/chat/index.js';
import { chatMessageRoutes } from '../routes/chat/messages.js';
import { liveAgentRoutes } from '../routes/live-agents.js';
import { chatWebhookRoutes } from '../routes/webhooks/index.js';
import { ticketSettingsRoutes } from '../routes/workspace/ticket-settings.js';

test(
  'workspace chat lifecycle, ticket acknowledgement, provider permissions, and webhook queue',
  {
    skip: !process.env.CHAT_TEST_DATABASE_URL,
  },
  async () => {
    assert.equal(process.env.DATABASE_URL, process.env.CHAT_TEST_DATABASE_URL);
    assert.match(new URL(process.env.CHAT_TEST_DATABASE_URL!).pathname, /test/);
    const app = Fastify();
    const userId = randomUUID(),
      tenantId = randomUUID();
    let role = 'admin';
    app.decorate('authenticate', async (request) => {
      request.user = { id: userId, name: 'Ada', email: '', tenantId, role };
    });
    await app.register(chatRoutes);
    await app.register(chatMessageRoutes);
    await app.register(chatWebhookRoutes);
    await app.register(liveAgentRoutes);
    await app.register(ticketSettingsRoutes);
    const call = async (
      method: 'GET' | 'POST' | 'PATCH' | 'PUT',
      path: string,
      status = 200,
      payload?: object
    ) => {
      const response = await app.inject({ method, url: `/v1${path}`, payload });
      assert.equal(response.statusCode, status, response.body);
      return response.body ? response.json() : undefined;
    };
    try {
      await db.insert(users).values({ id: userId, name: 'Ada', email: `${userId}@example.test` });
      await db.insert(tenants).values({ id: tenantId, name: 'Support', ownerId: userId });
      const [member] = await db
        .insert(memberships)
        .values({ tenantId, userId, role: 'admin' })
        .returning();
      await call('PATCH', `/agents/${member.id}`, 200, {
        skills: ['Billing'],
        status: 'available',
      });
      assert.deepEqual((await call('GET', '/agents')).data[0].skills, ['Billing']);
      const hook = await call('POST', '/webhooks', 201, {
        url: 'https://example.com/hooks',
        events: ['conversation.created'],
      });
      assert.ok(hook.secret);
      const contact = await call('POST', '/contacts', 201, { name: 'Customer' });
      const duplicate = await call('POST', '/contacts', 201, { name: 'Duplicate' });
      assert.equal((await call('GET', '/contacts?q=Customer')).data[0].id, contact.id);
      const conv = await call('POST', '/conversations', 201, {
        contact_id: duplicate.id,
        contact_name: 'Duplicate',
        channel: 'web',
      });
      assert.equal((await call('GET', '/conversations')).data[0].id, conv.id);
      await call('POST', `/contacts/${contact.id}/merge`, 200, { source_id: duplicate.id });
      const delivery = (await call('GET', `/webhooks/${hook.id}/deliveries`)).data[0];
      await call('POST', `/webhooks/${hook.id}/deliveries/${delivery.id}/retry`, 200, {});
      await call('POST', `/conversations/${conv.id}/takeover`, 200, {});
      await call('POST', `/conversations/${conv.id}/messages`, 201, { text: 'Hello' });
      await call('PUT', '/ticket-settings', 200, {
        auto_reply: 'Hello {{ name }}, case #{{ ticketId }}',
      });
      const ticket = await call('POST', '/tickets', 201, {
        subject: 'Billing',
        conversation_id: conv.id,
      });
      const messages = await call('GET', `/conversations/${conv.id}/messages`);
      assert.equal(messages.data[1].text, `Hello Customer, case #${ticket.number}`);
      await call('PATCH', `/tickets/${ticket.id}`, 200, { status: 'resolved' });
      await call('PATCH', `/conversations/${conv.id}`, 200, { status: 'resolved' });
      const knowledge = await call('POST', '/knowledge-bases', 201, { name: 'Help' });
      await call('POST', `/knowledge-bases/${knowledge.id}/sources/url`, 202, {
        url: 'https://example.com/help',
      });
      await call('POST', '/channels', 201, { type: 'telegram', name: 'Telegram' });
      role = 'viewer';
      await call('GET', '/channels');
      await call('POST', '/channels', 403, { type: 'email', name: 'Email' });
    } finally {
      await app.close();
      await db.delete(users).where(eq(users.id, userId));
      await disconnectDatabase();
    }
  }
);
