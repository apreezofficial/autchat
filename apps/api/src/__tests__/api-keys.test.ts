import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { inArray } from 'drizzle-orm';
import { buildApp } from '../app.js';
import { db, disconnectDatabase } from '../db/index.js';
import { memberships, sessions, tenants, users } from '../db/schema.js';

test(
  'workspace API keys are shown once, tenant scoped, and revocable',
  {
    skip: !process.env.CHAT_TEST_DATABASE_URL,
  },
  async () => {
    const testUrl = process.env.CHAT_TEST_DATABASE_URL!;
    assert.equal(process.env.DATABASE_URL, testUrl);
    assert.match(new URL(testUrl).pathname, /test/);
    const app = await buildApp();
    const a = randomUUID(),
      b = randomUUID();
    const tenantA = randomUUID(),
      tenantB = randomUUID();
    const tokenA = randomBytes(32).toString('hex'),
      tokenB = randomBytes(32).toString('hex');
    const bearer = (token: string) => ({ authorization: `Bearer ${token}` });
    try {
      await db.insert(users).values([
        { id: a, email: `${a}@example.test` },
        { id: b, email: `${b}@example.test` },
      ]);
      await db.insert(tenants).values([
        { id: tenantA, ownerId: a, name: 'A' },
        { id: tenantB, ownerId: b, name: 'B' },
      ]);
      await db.insert(memberships).values([
        { userId: a, tenantId: tenantA },
        { userId: b, tenantId: tenantB },
      ]);
      const expiresAt = new Date(Date.now() + 60_000);
      await db.insert(sessions).values([
        { userId: a, token: tokenA, expiresAt },
        { userId: b, token: tokenB, expiresAt },
      ]);
      const created = await app.inject({
        method: 'POST',
        url: '/v1/api-keys',
        headers: bearer(tokenA),
        payload: { name: 'Server', mode: 'test' },
      });
      assert.equal(created.statusCode, 201, created.body);
      const { id, secret } = created.json<{ id: string; secret: string }>();
      assert.match(secret, /^sk_test_/);
      const list = await app.inject({ url: '/v1/api-keys', headers: bearer(tokenA) });
      assert.equal(list.statusCode, 200);
      assert.equal(list.json().data[0].id, id);
      assert.equal(Object.hasOwn(list.json().data[0], 'secret'), false);
      assert.equal(list.body.includes(secret), false);
      assert.equal(
        (await app.inject({ url: '/v1/contacts', headers: bearer(secret) })).statusCode,
        200
      );
      assert.equal(
        (
          await app.inject({
            url: '/v1/contacts',
            headers: { ...bearer(secret), 'x-autchat-tenant': tenantB },
          })
        ).statusCode,
        403
      );
      assert.equal(
        (await app.inject({ method: 'DELETE', url: `/v1/api-keys/${id}`, headers: bearer(tokenB) }))
          .statusCode,
        404
      );
      assert.equal(
        (await app.inject({ method: 'DELETE', url: `/v1/api-keys/${id}`, headers: bearer(tokenA) }))
          .statusCode,
        200
      );
      assert.equal(
        (await app.inject({ url: '/v1/contacts', headers: bearer(secret) })).statusCode,
        401
      );
    } finally {
      await app.close();
      await db.delete(users).where(inArray(users.id, [a, b]));
      await disconnectDatabase();
    }
  }
);
