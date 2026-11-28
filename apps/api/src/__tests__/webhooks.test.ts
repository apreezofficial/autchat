import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { test } from 'node:test';
import { webhookUrl } from '../routes/webhooks/index.js';
import {
  decryptWebhookSecret,
  encryptWebhookSecret,
  signWebhookPayload,
} from '../webhooks/delivery.js';

test('webhook secrets are encrypted and the signature covers timestamp and exact body', () => {
  const old = process.env.WEBHOOK_ENCRYPTION_KEY;
  process.env.WEBHOOK_ENCRYPTION_KEY = 'test-encryption-key-at-least-32-characters';
  try {
    const secret = 'whsec_test_private_value';
    const encrypted = encryptWebhookSecret(secret);
    assert.notEqual(encrypted, secret);
    assert.equal(decryptWebhookSecret(encrypted), secret);
    const changed = `${encrypted.slice(0, 35)}${encrypted[35] === 'A' ? 'B' : 'A'}${encrypted.slice(36)}`;
    assert.throws(() => decryptWebhookSecret(changed));

    const body = '{"id":"evt_1","type":"ticket.created"}';
    const timestamp = 1_700_000_000;
    const expected = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
    assert.equal(signWebhookPayload(secret, timestamp, body), `t=${timestamp},v1=${expected}`);
    assert.notEqual(
      signWebhookPayload(secret, timestamp, body),
      signWebhookPayload(secret, timestamp, `${body} `)
    );
  } finally {
    if (old === undefined) delete process.env.WEBHOOK_ENCRYPTION_KEY;
    else process.env.WEBHOOK_ENCRYPTION_KEY = old;
  }
});

test('webhook URL validation rejects local and non HTTPS targets', () => {
  assert.equal(webhookUrl('https://example.com/hook'), 'https://example.com/hook');
  for (const url of [
    'http://example.com',
    'https://localhost/hook',
    'https://127.0.0.1/hook',
    'https://user:password@example.com',
    'https://[::1]/hook',
  ]) {
    assert.throws(() => webhookUrl(url));
  }
});
