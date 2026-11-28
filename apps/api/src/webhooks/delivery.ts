import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from 'node:crypto';
import { lookup } from 'node:dns/promises';
import { request as httpsRequest } from 'node:https';
import { BlockList } from 'node:net';
import type { FastifyInstance } from 'fastify';
import { and, eq, inArray, lte } from 'drizzle-orm';
import { db } from '../db/index.js';
import {
  chatEvents,
  chatRecords,
  chatWebhookDeliveries,
  memberships,
  tenants,
  users,
} from '../db/schema.js';
import { sendWebhookFailureEmail } from '../utils/email.js';
import { ApiError } from '../utils/apiError.js';
import { patchRecord } from '../routes/chat/core.js';
import { onWebhookQueued } from './notify.js';

const retryMs = [60_000, 300_000, 1_800_000, 7_200_000, 43_200_000];
const blocked = new BlockList();
for (const [range, bits] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['224.0.0.0', 4],
  ['240.0.0.0', 4],
] as const)
  blocked.addSubnet(range, bits, 'ipv4');
for (const [range, bits] of [
  ['::', 128],
  ['::1', 128],
  ['fc00::', 7],
  ['fe80::', 10],
  ['ff00::', 8],
  ['::ffff:0:0', 96],
] as const)
  blocked.addSubnet(range, bits, 'ipv6');

function encryptionKey(): Buffer {
  const value = process.env.WEBHOOK_ENCRYPTION_KEY ?? process.env.BETTER_AUTH_SECRET;
  if (!value || value.length < 32)
    throw new ApiError('Webhook encryption key is not configured', 503, 'SERVICE_UNAVAILABLE');
  return createHash('sha256').update(value).digest();
}

export function encryptWebhookSecret(secret: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64url');
}

export function decryptWebhookSecret(encoded: string): string {
  const data = Buffer.from(encoded, 'base64url');
  const decipher = createDecipheriv('aes-256-gcm', encryptionKey(), data.subarray(0, 12));
  decipher.setAuthTag(data.subarray(12, 28));
  return Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString('utf8');
}

export function signWebhookPayload(secret: string, timestamp: number, payload: string): string {
  const signature = createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest('hex');
  return `t=${timestamp},v1=${signature}`;
}

async function postWebhook(
  urlString: string,
  payload: string,
  signature: string
): Promise<{ ok: boolean; response: string }> {
  const url = new URL(urlString);
  if (url.protocol !== 'https:') throw new Error('Webhook URL must use HTTPS');
  const addresses = await lookup(url.hostname, { all: true });
  if (
    !addresses.length ||
    addresses.some((item) => blocked.check(item.address, item.family === 4 ? 'ipv4' : 'ipv6'))
  )
    throw new Error('Webhook hostname resolves to a restricted address');
  const address = addresses[0];
  return new Promise((resolve, reject) => {
    const req = httpsRequest(
      url,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
          'X-Signature': signature,
        },
        timeout: 10_000,
        lookup: (_hostname, _options, callback) => callback(null, address.address, address.family),
      },
      (res) => {
        res.resume();
        res.on('end', () =>
          resolve({
            ok: (res.statusCode ?? 0) >= 200 && (res.statusCode ?? 0) < 300,
            response: `${res.statusCode ?? 0} ${res.statusMessage ?? ''}`.slice(0, 300),
          })
        );
        res.on('error', reject);
      }
    );
    req.on('timeout', () => req.destroy(new Error('Webhook timed out')));
    req.on('error', reject);
    req.end(payload);
  });
}

async function deliverOne(id: string, app: FastifyInstance): Promise<void> {
  const [claimed] = await db
    .update(chatWebhookDeliveries)
    .set({ status: 'processing' })
    .where(and(eq(chatWebhookDeliveries.id, id), eq(chatWebhookDeliveries.status, 'pending')))
    .returning();
  if (!claimed) return;
  const [hook] = await db
    .select()
    .from(chatRecords)
    .where(and(eq(chatRecords.id, claimed.webhookId), eq(chatRecords.tenantId, claimed.tenantId)))
    .limit(1);
  const [event] = await db
    .select()
    .from(chatEvents)
    .where(and(eq(chatEvents.id, claimed.eventId), eq(chatEvents.tenantId, claimed.tenantId)))
    .limit(1);
  if (!hook || !event || hook.data.active !== true) {
    await db
      .update(chatWebhookDeliveries)
      .set({ status: 'cancelled' })
      .where(eq(chatWebhookDeliveries.id, id));
    return;
  }
  const payload = JSON.stringify({
    id: event.id,
    type: event.type,
    data: event.data,
    created_at: event.createdAt.toISOString(),
  });
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signWebhookPayload(
    decryptWebhookSecret(String(hook.data.secret_encrypted)),
    timestamp,
    payload
  );
  let response = '';
  let success = false;
  try {
    const result = await postWebhook(String(hook.data.url), payload, signature);
    response = result.response;
    success = result.ok;
  } catch (error) {
    response = error instanceof Error ? error.message.slice(0, 300) : 'Network error';
  }
  const attempts = claimed.attempts + 1;
  const delay = retryMs[attempts - 1];
  await db
    .update(chatWebhookDeliveries)
    .set({
      status: success ? 'delivered' : delay ? 'pending' : 'failed',
      attempts,
      nextAttemptAt: delay ? new Date(Date.now() + delay) : new Date(),
      lastResponse: response,
    })
    .where(eq(chatWebhookDeliveries.id, id));
  await patchRecord(
    hook,
    success
      ? { last_delivery_at: new Date().toISOString() }
      : { failure_count: Number(hook.data.failure_count ?? 0) + 1 }
  );
  if (!success && !delay) {
    const admins = await db
      .select({ id: users.id, email: users.email, workspace: tenants.name })
      .from(memberships)
      .innerJoin(users, eq(users.id, memberships.userId))
      .innerJoin(tenants, eq(tenants.id, memberships.tenantId))
      .where(
        and(
          eq(memberships.tenantId, claimed.tenantId),
          eq(memberships.status, 'active'),
          inArray(memberships.role, ['owner', 'admin']),
          eq(users.emailVerified, true)
        )
      );
    await Promise.all(
      admins.map((admin) =>
        sendWebhookFailureEmail(admin.email, admin.workspace, id, admin.id).catch((error) =>
          app.log.warn({ err: error, deliveryId: id }, 'Webhook failure email could not be queued')
        )
      )
    );
  }
}

export function startWebhookWorker(app: FastifyInstance): void {
  let recoveryPending = true;
  let running = false;
  let rerun = false;
  const poll = async () => {
    // Sweeps can overlap when a batch takes longer than the interval. Keep one
    // pass in flight and run a single follow-up so fresh rows are not missed.
    if (running) {
      rerun = true;
      return;
    }
    running = true;
    try {
      if (recoveryPending) {
        await db
          .update(chatWebhookDeliveries)
          .set({ status: 'pending' })
          .where(eq(chatWebhookDeliveries.status, 'processing'));
        recoveryPending = false;
      }
      const due = await db
        .select({ id: chatWebhookDeliveries.id })
        .from(chatWebhookDeliveries)
        .where(
          and(
            eq(chatWebhookDeliveries.status, 'pending'),
            lte(chatWebhookDeliveries.nextAttemptAt, new Date())
          )
        )
        .limit(20);
      await Promise.all(due.map((row) => deliverOne(row.id, app)));
    } catch (error) {
      app.log.error({ err: error }, 'Webhook delivery poll failed');
    } finally {
      running = false;
      if (rerun) {
        rerun = false;
        void poll();
      }
    }
  };
  const timer = setInterval(() => void poll(), 5_000);
  timer.unref();
  // Sweep only as a fallback: new deliveries trigger a pass right away.
  const unsubscribe = onWebhookQueued(() => void poll());
  app.addHook('onClose', async () => {
    clearInterval(timer);
    unsubscribe();
  });
}
