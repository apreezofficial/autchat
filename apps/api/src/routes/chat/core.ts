import { randomBytes, randomUUID } from 'node:crypto';
import { and, desc, eq, sql } from 'drizzle-orm';
import type { FastifyRequest } from 'fastify';
import { db } from '../../db/index.js';
import { chatEvents, chatRecords, chatWebhookDeliveries, memberships } from '../../db/schema.js';
import { ApiError } from '../../utils/apiError.js';
import { emitChatEvent } from './realtime.js';
import { notifyWebhookQueued } from '../../webhooks/notify.js';

export type ChatKind =
  | 'conversations'
  | 'tickets'
  | 'contacts'
  | 'ai-assistants'
  | 'agent-versions'
  | 'knowledge-bases'
  | 'knowledge-sources'
  | 'channels'
  | 'webhooks'
  | 'feedback'
  | 'widget-updates';
export type ChatRecord = typeof chatRecords.$inferSelect;
export const list = <T>(data: T[], hasMore = false, nextCursor: string | null = null) => ({
  data,
  next_cursor: nextCursor,
  has_more: hasMore,
});
export const object = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
export const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
export const now = () => new Date().toISOString();
export const newId = (prefix: string) => `${prefix}_${randomUUID()}`;
export const secret = (prefix: string) => `${prefix}_${randomBytes(24).toString('base64url')}`;

export function tenantId(request: FastifyRequest): string {
  const id = request.user?.tenantId;
  if (!id) throw new ApiError('No tenant for this account', 403, 'FORBIDDEN');
  return id;
}

export async function requireActiveMembership(request: FastifyRequest): Promise<void> {
  if (request.user?.apiKey && request.user.tenantId && request.method === 'GET') return;
  if (!request.user?.id || !request.user.tenantId)
    throw new ApiError('Workspace access required', 403, 'FORBIDDEN');
  const [member] = await db
    .select({ id: memberships.id })
    .from(memberships)
    .where(
      and(
        eq(memberships.userId, request.user.id),
        eq(memberships.tenantId, request.user.tenantId),
        eq(memberships.status, 'active')
      )
    )
    .limit(1);
  if (!member) throw new ApiError('Workspace access required', 403, 'FORBIDDEN');
}

export function requireEditor(request: FastifyRequest): void {
  if (request.user?.role === 'viewer') throw new ApiError('Read only access', 403, 'FORBIDDEN');
}

export function requireAdmin(request: FastifyRequest): void {
  if (request.user?.role !== 'owner' && request.user?.role !== 'admin')
    throw new ApiError('Admin access required', 403, 'FORBIDDEN');
}

export function publicRecord(row: ChatRecord): Record<string, unknown> {
  const {
    secret_hash: _secretHash,
    secret_encrypted: _secretEncrypted,
    visitor_token_hash: _visitorHash,
    ...data
  } = row.data;
  return {
    ...data,
    id: row.id,
    created_at: row.createdAt.toISOString(),
    updated_at: row.updatedAt.toISOString(),
  };
}

export async function findRecord(tenant: string, kind: ChatKind, id: string): Promise<ChatRecord> {
  const [row] = await db
    .select()
    .from(chatRecords)
    .where(
      and(eq(chatRecords.id, id), eq(chatRecords.tenantId, tenant), eq(chatRecords.kind, kind))
    )
    .limit(1);
  if (!row) throw new ApiError('Not found', 404, 'NOT_FOUND');
  return row;
}

export async function getRecords(tenant: string, kind: ChatKind, q = '', cursor = '', limit = 50) {
  const safeLimit = Number.isInteger(limit) ? Math.min(Math.max(limit, 1), 100) : 50;
  let before: { created_at: string; id: string } | null = null;
  if (cursor) {
    try {
      const parsed = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as {
        created_at: string;
        id: string;
      };
      if (!parsed.id || Number.isNaN(Date.parse(parsed.created_at))) throw new Error();
      before = parsed;
    } catch {
      throw new ApiError('Invalid cursor', 422);
    }
  }
  const where = and(
    eq(chatRecords.tenantId, tenant),
    eq(chatRecords.kind, kind),
    before
      ? sql`(${chatRecords.createdAt}, ${chatRecords.id}) < (${new Date(before.created_at)}, ${before.id})`
      : undefined,
    q ? sql`${chatRecords.data}::text ILIKE ${`%${q}%`}` : undefined
  );
  const rows = await db
    .select()
    .from(chatRecords)
    .where(where)
    .orderBy(desc(chatRecords.createdAt), desc(chatRecords.id))
    .limit(safeLimit + 1);
  const hasMore = rows.length > safeLimit;
  const page = rows.slice(0, safeLimit);
  const last = page.at(-1);
  return list(
    page.map(publicRecord),
    hasMore,
    hasMore && last
      ? Buffer.from(
          JSON.stringify({ created_at: last.createdAt.toISOString(), id: last.id })
        ).toString('base64url')
      : null
  );
}

export async function createRecord(
  tenant: string,
  kind: ChatKind,
  prefix: string,
  data: Record<string, unknown>
) {
  const [row] = await db
    .insert(chatRecords)
    .values({ id: newId(prefix), tenantId: tenant, kind, data })
    .returning();
  return row;
}

export async function patchRecord(row: ChatRecord, patch: Record<string, unknown>) {
  const [updated] = await db
    .update(chatRecords)
    .set({ data: { ...row.data, ...patch }, updatedAt: new Date() })
    .where(and(eq(chatRecords.id, row.id), eq(chatRecords.tenantId, row.tenantId)))
    .returning();
  return updated;
}

export async function deleteRecord(row: ChatRecord) {
  await db
    .delete(chatRecords)
    .where(and(eq(chatRecords.id, row.id), eq(chatRecords.tenantId, row.tenantId)));
  return { ok: true };
}

export async function bumpContactCount(
  tenant: string,
  contactId: string,
  field: 'conversations_count' | 'tickets_count',
  delta: number
) {
  if (!contactId) return;
  await db
    .update(chatRecords)
    .set({
      data: sql`jsonb_set(${chatRecords.data}, ${`{${field}}`}, to_jsonb(greatest(0, coalesce((${chatRecords.data}->>${field})::int, 0) + ${delta})), true)`,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(chatRecords.id, contactId),
        eq(chatRecords.tenantId, tenant),
        eq(chatRecords.kind, 'contacts')
      )
    );
}

export async function publishEvent(tenant: string, type: string, data: Record<string, unknown>) {
  const [event] = await db
    .insert(chatEvents)
    .values({ id: newId('evt'), tenantId: tenant, type, data })
    .returning();
  const hooks = await db
    .select()
    .from(chatRecords)
    .where(and(eq(chatRecords.tenantId, tenant), eq(chatRecords.kind, 'webhooks')));
  const matching = hooks.filter(
    (hook) =>
      hook.data.active === true &&
      Array.isArray(hook.data.events) &&
      (hook.data.events as string[]).includes(type)
  );
  if (matching.length) {
    await db.insert(chatWebhookDeliveries).values(
      matching.map((hook) => ({
        id: newId('del'),
        tenantId: tenant,
        webhookId: hook.id,
        eventId: event.id,
      }))
    );
    // Deliver now; the worker's interval only sweeps retries and missed rows.
    notifyWebhookQueued();
  }
  emitChatEvent(tenant, { id: event.id, type, data, created_at: event.createdAt.toISOString() });
  return event;
}

export const bodySchema = (required: string[] = []) => ({
  type: 'object' as const,
  required,
  additionalProperties: true,
  properties: Object.fromEntries(required.map((key) => [key, { type: 'string', minLength: 1 }])),
});
export const paramsSchema = {
  type: 'object' as const,
  required: ['id'],
  properties: { id: { type: 'string', minLength: 1 } },
};
