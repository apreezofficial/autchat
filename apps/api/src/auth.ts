import { createHash, randomUUID } from 'node:crypto';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { eq } from 'drizzle-orm';
import { betterAuth } from 'better-auth';
import { bearer, emailOTP } from 'better-auth/plugins';
import { db } from './db/index.js';
import { accounts, memberships, sessions, tenants, users, verifications } from './db/schema.js';
import { sendOtpEmail } from './utils/email.js';
import { buildMagicLink } from './utils/magic-link.js';

const trustedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3001',
  ...(process.env.CORS_ORIGIN ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
];

export const auth = betterAuth({
  appName: 'autchat',
  basePath: '/v1/auth',
  baseURL: process.env.BETTER_AUTH_URL ?? `http://localhost:${process.env.PORT ?? 4000}`,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      user: users,
      session: sessions,
      account: accounts,
      verification: verifications,
    },
  }),
  trustedOrigins: Array.from(new Set(trustedOrigins)),
  user: {
    additionalFields: {
      tenantName: {
        type: 'string',
        input: true,
        required: false,
      },
    },
  },
  // Passwordless by design: social login + email OTP only.
  emailAndPassword: { enabled: false },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: { enabled: true, maxAge: 60 * 5 },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      accessType: 'offline',
      prompt: 'consent',
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          const pending = user as typeof user & { tenantName?: string | null };
          const name =
            pending.tenantName?.trim() ||
            `${(pending.name || pending.email.split('@')[0] || 'My').trim()}'s workspace`;
          const tenantId = randomUUID();
          await db.insert(tenants).values({ id: tenantId, name, ownerId: pending.id });
          await db.insert(memberships).values({
            id: randomUUID(),
            tenantId,
            userId: pending.id,
            role: 'owner',
          });
        },
      },
    },
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    customRules: {
      '/email-otp/send-verification-otp': { window: 60, max: 10 },
      '/sign-in/email-otp': { window: 60, max: 20 },
    },
  },
  plugins: [
    bearer(),
    emailOTP({
      overrideDefaultEmailVerification: true,
      otpLength: 6,
      expiresIn: 300,
      allowedAttempts: 3,
      storeOTP: {
        hash: async (otp) => createHash('sha256').update(otp).digest('hex'),
      },
      async sendVerificationOTP({ email, otp, type }) {
        await sendOtpEmail(email, otp, type, buildMagicLink(email, otp));
      },
    }),
  ],
});

export async function userExists(email: string): Promise<boolean> {
  const found = await db.query.users.findFirst({
    where: eq(users.email, email.toLowerCase()),
    columns: { id: true },
  });
  return Boolean(found);
}

export type Auth = typeof auth;
