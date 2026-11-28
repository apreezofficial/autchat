import { randomUUID } from 'node:crypto';
import { db } from '../db/index.js';
import { memberships, tenants, users } from '../db/schema.js';

type NewAccount = {
  email: string;
  name?: string;
  tenantName?: string;
};

export async function createTenantForUser(
  userId: string,
  displayName: string,
  tenantName?: string | null
): Promise<void> {
  const name = tenantName?.trim() || `${displayName.trim() || 'My'}'s workspace`;
  const tenantId = randomUUID();
  await db.insert(tenants).values({ id: tenantId, name, ownerId: userId });
  await db.insert(memberships).values({
    id: randomUUID(),
    tenantId,
    userId,
    role: 'owner',
  });
}

export async function createPendingUser(account: NewAccount): Promise<void> {
  const email = account.email.toLowerCase();
  const name = account.name?.trim() || email.split('@')[0];
  const id = randomUUID();
  await db.insert(users).values({
    id,
    email,
    name,
    emailVerified: true,
    tenantName: account.tenantName?.trim() || null,
  });
  await createTenantForUser(id, name, account.tenantName);
}
