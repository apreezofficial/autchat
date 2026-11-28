import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildApp } from '../app.js';

test('unexpected database errors do not disclose SQL or input values', async () => {
  const app = await buildApp();
  app.get('/_test/database-error', async () => {
    throw new Error('Failed query: insert into users; params: private@example.test');
  });
  try {
    const response = await app.inject('/_test/database-error');
    assert.equal(response.statusCode, 500);
    assert.equal(response.json().error.message, 'Internal server error');
    assert.equal(typeof response.json().error.request_id, 'string');
    assert.doesNotMatch(response.body, /insert into|private@example/);
  } finally {
    await app.close();
  }
});

test(
  'OTP request reports email provider rejection instead of success',
  {
    skip: !process.env.CHAT_TEST_DATABASE_URL,
  },
  async (t) => {
    const { randomUUID } = await import('node:crypto');
    const { eq } = await import('drizzle-orm');
    const { db, disconnectDatabase } = await import('../db/index.js');
    const { users } = await import('../db/schema.js');
    assert.equal(process.env.DATABASE_URL, process.env.CHAT_TEST_DATABASE_URL);
    assert.match(new URL(process.env.DATABASE_URL!).pathname, /test/);
    const id = randomUUID();
    const email = `${id}@example.test`;
    process.env.SENDBYTE_API_KEY = 'test-placeholder';
    process.env.EMAIL_FROM = 'Autchat <team@example.test>';
    t.mock.method(globalThis, 'fetch', async () =>
      Response.json(
        {
          error: { code: 'domain_not_verified' },
        },
        { status: 403 }
      )
    );
    const app = await buildApp();
    try {
      await db.insert(users).values({ id, name: 'Example', email });
      const response = await app.inject({
        method: 'POST',
        url: '/v1/auth/otp/request',
        payload: { email, purpose: 'login' },
      });
      assert.equal(response.statusCode, 502, response.body);
      assert.equal(response.json().error.code, 'email_delivery_failed');
    } finally {
      await app.close();
      await db.delete(users).where(eq(users.id, id));
      await disconnectDatabase();
    }
  }
);
