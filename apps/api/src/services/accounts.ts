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

/** "ada.obi_99@x.com" becomes "Ada Obi 99". Only used when the person gave no name. */
export function nameFromEmail(email: string): string {
  const words = email
    .split('@')[0]
    .split(/[._+-]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1));
  return (words.join(' ') || 'My').slice(0, 60);
}

export async function createPendingUser(account: NewAccount): Promise<void> {
  const email = account.email.toLowerCase();
  const name = account.name?.trim() || nameFromEmail(email);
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
