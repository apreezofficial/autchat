import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import type { FastifyInstance } from 'fastify';
import { eq } from 'drizzle-orm';
import { buildApp } from '../app.js';
import { db, disconnectDatabase } from '../db/index.js';
import { tenants, users } from '../db/schema.js';
import { bumpContactCount, createRecord, getRecords, publishEvent } from '../routes/chat/core.js';

const enabled = Boolean(process.env.CHAT_TEST_DATABASE_URL);
let app: FastifyInstance;
let tenantId = '';
let userId = '';
let publicKey = '';

before(async () => {
  if (!enabled) return;
  if (process.env.DATABASE_URL !== process.env.CHAT_TEST_DATABASE_URL)
    throw new Error(
      'CHAT_TEST_DATABASE_URL must match DATABASE_URL for this disposable test database'
    );
  if (!new URL(process.env.CHAT_TEST_DATABASE_URL!).pathname.includes('test'))
    throw new Error('Chat integration tests require a database with test in its name');
  userId = randomUUID();
  tenantId = randomUUID();
  await db
    .insert(users)
    .values({ id: userId, email: `chat-test-${userId}@example.com`, name: 'Chat test' });
  await db.insert(tenants).values({ id: tenantId, ownerId: userId, name: 'Chat test' });
  publicKey = `pk_live_${createHash('sha256').update(tenantId).digest('hex').slice(0, 16)}`;
  app = await buildApp();
  await app.ready();
});

after(async () => {
  if (!enabled || !tenantId) return;
  if (app) await app.close();
  await db.delete(tenants).where(eq(tenants.id, tenantId));
  await db.delete(users).where(eq(users.id, userId));
  await disconnectDatabase();
});

test(
  'widget requires a public key and visitor token; messages are idempotent',
  { skip: !enabled },
  async () => {
    const unauthorized = await app.inject({
      method: 'POST',
      url: '/v1/widget/conversations',
      payload: {},
    });
    assert.equal(unauthorized.statusCode, 401);

    const created = await app.inject({
      method: 'POST',
      url: '/v1/widget/conversations',
      headers: { 'x-public-key': publicKey },
      payload: { name: 'A visitor' },
    });
    assert.equal(created.statusCode, 201);
    const conversation = created.json<{ id: string; visitor_token: string }>();
    assert.ok(conversation.id.startsWith('cnv_'));
    assert.ok(conversation.visitor_token);
    assert.equal(JSON.stringify(conversation).includes('visitor_token_hash'), false);

    const endpoint = `/v1/widget/conversations/${conversation.id}/messages`;
    const missingVisitorToken = await app.inject({
      method: 'POST',
      url: endpoint,
      headers: { 'x-public-key': publicKey },
      payload: { text: 'Hello' },
    });
    assert.equal(missingVisitorToken.statusCode, 401);

    const options = {
      method: 'POST' as const,
      url: endpoint,
      headers: { 'x-public-key': publicKey, authorization: `Bearer ${conversation.visitor_token}` },
      payload: { text: 'Hello', client_msg_id: 'once' },
    };
    const first = await app.inject(options);
    const second = await app.inject(options);
    assert.equal(first.statusCode, 201);
    assert.equal(second.statusCode, 201);
    assert.equal(first.json().id, second.json().id);
    assert.equal(first.json().seq, 1);
  }
);

test('records and events stay within their tenant', { skip: !enabled }, async () => {
  const row = await createRecord(tenantId, 'contacts', 'con', { name: 'Test contact' });
  await bumpContactCount(tenantId, row.id, 'conversations_count', 1);
  await publishEvent(tenantId, 'contact.created', { id: row.id });
  const own = await getRecords(tenantId, 'contacts', 'Test contact');
  const other = await getRecords(randomUUID(), 'contacts', 'Test contact');
  assert.equal(
    own.data.some((record) => record.id === row.id),
    true
  );
  assert.equal(own.data.find((record) => record.id === row.id)?.conversations_count, 1);
  assert.equal(other.data.length, 0);
});

test(
  'widget uses published instructions and stores the Groq reply once',
  { skip: !enabled },
  async (t) => {
    const savedKey = process.env.GROQ_API_KEY;
    process.env.GROQ_API_KEY = 'test-key';
    t.after(() => {
      if (savedKey === undefined) delete process.env.GROQ_API_KEY;
      else process.env.GROQ_API_KEY = savedKey;
    });
    const instructions = 'Ask for the order number before discussing shipment.';
    await createRecord(tenantId, 'ai-assistants', 'agt', {
      name: 'Order support',
      status: 'active',
      instructions,
    });
    const groq = t.mock.method(globalThis, 'fetch', async (url: string, request: RequestInit) => {
      assert.equal(url, 'https://api.groq.com/openai/v1/chat/completions');
      const { messages } = JSON.parse(String(request.body));
      assert.ok(messages[0].content.includes(instructions));
      assert.deepEqual(messages.at(-1), { role: 'user', content: 'Where is my order?' });
      return Response.json({ choices: [{ message: { content: 'What is your order number?' } }] });
    });
    const created = await app.inject({
      method: 'POST',
      url: '/v1/widget/conversations',
      headers: { 'x-public-key': publicKey },
      payload: { name: 'A customer' },
    });
    assert.equal(created.statusCode, 201);
    const { id, visitor_token } = created.json();
    const options = {
      method: 'POST' as const,
      url: `/v1/widget/conversations/${id}/messages`,
      headers: { 'x-public-key': publicKey, authorization: `Bearer ${visitor_token}` },
      payload: { text: 'Where is my order?', client_msg_id: 'order-question' },
    };
    const first = await app.inject(options);
    const retry = await app.inject(options);
    assert.equal(first.statusCode, 201, first.body);
    assert.equal(retry.statusCode, 201, retry.body);
    assert.equal(first.json().assistant_reply.text, 'What is your order number?');
    assert.equal(first.json().assistant_reply.id, retry.json().assistant_reply.id);
    assert.equal(groq.mock.callCount(), 1);
  }
);
