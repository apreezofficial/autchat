import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildMagicLink, verifyMagicToken } from '../utils/magic-link.js';

test('magic link token round-trips email and otp', () => {
  process.env.BETTER_AUTH_SECRET = 'test-secret';
  const link = buildMagicLink('Ada@Example.com', '123456');
  const token = new URL(link).searchParams.get('token')!;
  assert.deepEqual(verifyMagicToken(token), { email: 'ada@example.com', otp: '123456' });
});

test('magic link token rejects tampering', () => {
  process.env.BETTER_AUTH_SECRET = 'test-secret';
  const token = new URL(buildMagicLink('ada@example.com', '123456')).searchParams.get('token')!;
  const [payload, signature] = token.split('.');
  assert.throws(() => verifyMagicToken(`${payload}.${signature.slice(0, -1)}X`), /invalid_token/);
});
