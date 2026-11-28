import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
import { test } from 'node:test';
import Fastify from 'fastify';
import { eq } from 'drizzle-orm';
import { db, disconnectDatabase } from '../db/index.js';
import { addOnItems, tenants, users } from '../db/schema.js';
import { bachsRoutes, createHourlyCheckout } from '../routes/bachs.js';

test(
  'sandbox checkout grants hours exactly once after verified payment',
  {
    skip: !process.env.CHAT_TEST_DATABASE_URL,
  },
  async (t) => {
    assert.equal(process.env.DATABASE_URL, process.env.CHAT_TEST_DATABASE_URL);
    assert.match(new URL(process.env.DATABASE_URL!).pathname, /test/);
    process.env.BACHS_API_KEY = 'sk_sandbox_fixture';
    process.env.BACHS_WEBHOOK_SECRET = 'fixture-signing-secret';
    process.env.APP_URL = 'http://localhost:3000';
    const userId = randomUUID(),
      tenantId = randomUUID(),
      checkoutId = `chk_${randomUUID()}`;
    const app = Fastify();
    await app.register(bachsRoutes);
    t.mock.method(globalThis, 'fetch', async (url: string, options: RequestInit) => {
      assert.equal(url, 'https://sandbox-api.bachs.io/v1/checkout-sessions');
      assert.deepEqual(JSON.parse(String(options.body)).pricing, {
        currency: 'USD',
        amount: '10.00',
      });
      return Response.json(
        { checkout_id: checkoutId, checkout_url: 'https://checkout.bachs.io/c/example' },
        { status: 201 }
      );
    });
    async function deliver(amount: string, signed = true) {
      const payload = JSON.stringify({
        type: 'collection.succeeded',
        data: {
          checkout_id: checkoutId,
          amount,
          currency: 'USD',
          status: 'SUCCEEDED',
        },
      });
      const timestamp = Math.floor(Date.now() / 1000);
      const hmac = createHmac('sha256', signed ? 'fixture-signing-secret' : 'not-the-secret')
        .update(`${timestamp}.${payload}`)
        .digest('hex');
      return app.inject({
        method: 'POST',
        url: '/v1/billing/bachs/webhook',
        headers: {
          'content-type': 'application/json',
          'x-bachs-signature-v2': `t=${timestamp},v1=${hmac}`,
        },
        payload,
      });
    }
    try {
      await db.insert(users).values({ id: userId, email: `${userId}@example.test` });
      await db.insert(tenants).values({ id: tenantId, ownerId: userId, name: 'Billing test' });
      assert.equal((await createHourlyCheckout(tenantId, 10, 100)).checkout_id, checkoutId);
      assert.equal((await deliver('10.00', false)).statusCode, 401);
      assert.equal((await deliver('9.00')).statusCode, 409);
      assert.equal(await db.$count(addOnItems, eq(addOnItems.tenantId, tenantId)), 0);
      const results = await Promise.all([deliver('10.00'), deliver('10.00')]);
      for (const result of results) assert.equal(result.statusCode, 200, result.body);
      const [item] = await db.select().from(addOnItems).where(eq(addOnItems.tenantId, tenantId));
      assert.equal(item.quantity, 10);
    } finally {
      await app.close();
      await db.delete(users).where(eq(users.id, userId));
      await disconnectDatabase();
    }
  }
);
