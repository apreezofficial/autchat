import { createHmac, timingSafeEqual } from 'node:crypto';

const TTL_MS = 5 * 60 * 1000;

const secret = () => process.env.BETTER_AUTH_SECRET ?? 'dev-only-secret-change-me';
const appUrl = () =>
  (process.env.APP_URL || process.env.CORS_ORIGIN?.split(',')[0] || 'http://localhost:3000')
    .trim()
    .replace(/\/$/, '');

export function buildMagicLink(email: string, otp: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email: email.toLowerCase(), otp, exp: Date.now() + TTL_MS })
  ).toString('base64url');
  const signature = createHmac('sha256', secret()).update(payload).digest('base64url');
  return `${appUrl()}/auth/verify?token=${payload}.${signature}`;
}

export function verifyMagicToken(token: string): { email: string; otp: string } {
  const [payload, signature, ...extra] = token.split('.');
  if (!payload || !signature || extra.length) throw new Error('invalid_token');

  const expected = createHmac('sha256', secret()).update(payload).digest('base64url');
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new Error('invalid_token');

  let parsed: { email?: unknown; otp?: unknown; exp?: unknown };
  try {
    parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    throw new Error('invalid_token');
  }
  if (
    typeof parsed.email !== 'string' ||
    typeof parsed.otp !== 'string' ||
    typeof parsed.exp !== 'number' ||
    parsed.exp < Date.now()
  ) {
    throw new Error('invalid_token');
  }
  return { email: parsed.email, otp: parsed.otp };
}
