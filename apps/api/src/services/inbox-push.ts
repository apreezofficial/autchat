import { and, eq, inArray } from 'drizzle-orm';
import { db } from '../db/index.js';
import { devices, memberships } from '../db/schema.js';
import { hasVapidKeys, sendWebPush } from './push.js';

export async function notifyInbox(tenant: string, assignee: unknown) {
  if (!hasVapidKeys()) return;
  const rows = await db
    .select({ id: devices.id, token: devices.pushToken })
    .from(devices)
    .innerJoin(memberships, eq(devices.userId, memberships.userId))
    .where(
      and(
        eq(memberships.tenantId, tenant),
        eq(memberships.status, 'active'),
        inArray(memberships.role, ['owner', 'admin', 'agent']),
        typeof assignee === 'string' ? eq(memberships.userId, assignee) : undefined
      )
    );
  await Promise.allSettled(
    rows.map(async ({ id, token }) => {
      const result = await sendWebPush(token, {
        title: 'New Autchat message',
        body: 'A customer sent a message.',
        url: '/dashboard/inbox',
        tag: 'autchat-inbox',
      });
      if (result.expired) await db.delete(devices).where(eq(devices.id, id));
    })
  );
}
