import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { and, eq, sql } from 'drizzle-orm';
import type { FastifyPluginAsync } from 'fastify';
import { db } from '../db/index.js';
import { addOnItems, chatRecords } from '../db/schema.js';
import { ApiError } from '../utils/apiError.js';

export async function createHourlyCheckout(tenantId: string, quantity: number, unitCents: number) {
  const key = process.env.BACHS_API_KEY?.trim();
  const secret = process.env.BACHS_WEBHOOK_SECRET?.trim();
  if (!key?.startsWith('sk_sandbox_') || !secret || !process.env.APP_URL)
    throw new ApiError('Bachs sandbox checkout is not configured', 503, 'checkout_unavailable');
  const cents = quantity * unitCents;
  const amount = (cents / 100).toFixed(2);
  const success = new URL('/dashboard/addons?checkout=returned', process.env.APP_URL);
  const cancel = new URL('/dashboard/addons?checkout=cancelled', process.env.APP_URL);
  let response: Response;
  try {
    response = await fetch('https://sandbox-api.bachs.io/v1/checkout-sessions', {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': randomUUID(),
      },
      body: JSON.stringify({
        pricing: { currency: 'USD', amount },
        success_url: success.href,
        cancel_url: cancel.href,
      }),
    });
  } catch {
    throw new ApiError('Could not reach Bachs checkout', 502);
  }
  const data = (await response.json().catch(() => null)) as {
    checkout_id?: string;
    checkout_url?: string;
  } | null;
  if (!response.ok || !data?.checkout_id?.startsWith('chk_') || !data.checkout_url)
    throw new ApiError(
      'Bachs could not create checkout. Check the minimum charge and account settings.',
      502
    );
  const url = new URL(data.checkout_url);
  if (url.origin !== 'https://checkout.bachs.io' || url.username || url.password)
    throw new ApiError('Bachs returned an invalid checkout URL', 502);
  await db.insert(chatRecords).values({
    id: data.checkout_id,
    tenantId,
    kind: 'bachs-checkout',
    data: { amount, currency: 'USD', quantity, unitCents, fulfilled: false },
  });
  return { checkout_url: url.href, checkout_id: data.checkout_id };
}

export const bachsRoutes: FastifyPluginAsync = async (app) => {
  app.removeContentTypeParser('application/json');
  app.addContentTypeParser('application/json', { parseAs: 'buffer' }, (_, body, done) =>
    done(null, body)
  );
  app.post('/v1/billing/bachs/webhook', async (request) => {
    const secret = process.env.BACHS_WEBHOOK_SECRET?.trim();
    const raw = request.body;
    if (!secret || !process.env.BACHS_API_KEY?.startsWith('sk_sandbox_'))
      throw new ApiError('Bachs sandbox is not configured', 503);
    const parts = String(request.headers['x-bachs-signature-v2'] ?? '')
      .split(',')
      .map((v) => v.trim());
    const timestamp =
      parts.find((v) => v.startsWith('t='))?.slice(2) ??
      String(request.headers['x-bachs-timestamp'] ?? '');
    const signatures = parts.filter((v) => v.startsWith('v1=')).map((v) => v.slice(3));
    if (!signatures.length) signatures.push(String(request.headers['x-bachs-signature'] ?? ''));
    if (
      !Buffer.isBuffer(raw) ||
      !/^\d{10}$/.test(timestamp) ||
      Math.abs(Date.now() / 1000 - Number(timestamp)) > 300
    )
      throw new ApiError('Invalid or stale Bachs signature', 401);
    const expected = createHmac('sha256', secret)
      .update(timestamp + '.')
      .update(raw)
      .digest();
    if (
      !signatures.some(
        (value) =>
          /^[0-9a-f]{64}$/i.test(value) && timingSafeEqual(expected, Buffer.from(value, 'hex'))
      )
    )
      throw new ApiError('Invalid Bachs signature', 401);
    let event: {
      type?: string;
      data?: { checkout_id?: string; status?: string; amount?: string; currency?: string };
    } | null;
    try {
      event = JSON.parse(raw.toString('utf8'));
    } catch {
      throw new ApiError('Invalid event body', 422);
    }
    const payment = event?.data;
    if (
      event?.type !== 'collection.succeeded' ||
      payment?.status !== 'SUCCEEDED' ||
      !payment.checkout_id
    )
      return { ok: true };
    const checkoutId = payment.checkout_id;
    await db.transaction(async (tx) => {
      const where = and(eq(chatRecords.id, checkoutId), eq(chatRecords.kind, 'bachs-checkout'));
      const [checkout] = await tx.select().from(chatRecords).where(where).for('update');
      if (!checkout) throw new ApiError('Checkout has not been recorded yet', 404);
      if (checkout.data.fulfilled === true) return;
      if (payment.amount !== checkout.data.amount || payment.currency !== checkout.data.currency)
        throw new ApiError('Payment amount or currency did not match the checkout', 409);
      const quantity = Number(checkout.data.quantity);
      const unitPriceCents = Number(checkout.data.unitCents);
      await tx
        .insert(addOnItems)
        .values({
          tenantId: checkout.tenantId,
          addOnId: 'live',
          quantity,
          unitPriceCents,
          currency: 'USD',
        })
        .onConflictDoUpdate({
          target: [addOnItems.tenantId, addOnItems.addOnId],
          set: { quantity: sql`${addOnItems.quantity} + ${quantity}`, updatedAt: new Date() },
        });
      await tx
        .update(chatRecords)
        .set({ data: { ...checkout.data, fulfilled: true }, updatedAt: new Date() })
        .where(where);
    });
    return { ok: true };
  });
};
