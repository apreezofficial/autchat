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
