import { notifyInbox } from '../../services/inbox-push.js';
import type { FastifyPluginAsync } from 'fastify';
import { and, eq, gt, sql } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { chatMessages, chatRecords } from '../../db/schema.js';
import { ApiError } from '../../utils/apiError.js';
import {
  bodySchema,
  findRecord,
  list,
  newId,
  now,
  object,
  paramsSchema,
  patchRecord,
  publicRecord,
  publishEvent,
  requireActiveMembership,
  requireEditor,
  tenantId,
  text,
} from './core.js';

export function serializeMessage(row: typeof chatMessages.$inferSelect) {
  return {
    id: row.id,
    conversation_id: row.conversationId,
    client_msg_id: row.clientMsgId,
    seq: row.seq,
    sender_type: row.senderType,
    sender_id: row.senderId,
    content_type: row.contentType,
    text: row.text,
    status: row.status,
    source: row.source,
    created_at: row.createdAt.toISOString(),
  };
}

export async function addMessage(
  tenant: string,
  conversationId: string,
  body: Record<string, unknown>,
  senderType: 'visitor' | 'human' | 'system' | 'ai',
  senderId: string | null
) {
  const messageText = text(body.text);
  if (!messageText || messageText.length > 10000)
    throw new ApiError('Message text must be 1 to 10000 characters', 422);
  const clientMsgId = text(body.client_msg_id) || null;
  await findRecord(tenant, 'conversations', conversationId);
  const row = await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${conversationId}))`);
    const [lockedConversation] = await tx
      .select()
      .from(chatRecords)
      .where(
        and(
          eq(chatRecords.id, conversationId),
          eq(chatRecords.tenantId, tenant),
          eq(chatRecords.kind, 'conversations')
        )
      )
      .limit(1);
    if (!lockedConversation) throw new ApiError('Conversation not found', 404, 'NOT_FOUND');
    if (clientMsgId) {
      const [existing] = await tx
        .select()
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.conversationId, conversationId),
            eq(chatMessages.clientMsgId, clientMsgId)
          )
        )
        .limit(1);
      if (existing) return { message: existing, duplicate: true };
    }
    if (
      senderType === 'ai' &&
      (lockedConversation.data.mode !== 'ai' || lockedConversation.data.status !== 'open')
    )
      throw new ApiError('The conversation is no longer assigned to the assistant', 409);
    if (['closed', 'resolved'].includes(String(lockedConversation.data.status)))
      throw new ApiError('Conversation is closed', 409, 'CONVERSATION_CLOSED');
    if (
      senderType === 'human' &&
      ['whatsapp', 'messenger', 'instagram'].includes(String(lockedConversation.data.channel))
    ) {
      const lastInbound = Date.parse(String(lockedConversation.data.last_inbound_at ?? ''));
      if (!Number.isFinite(lastInbound) || Date.now() - lastInbound > 24 * 60 * 60 * 1000)
        throw new ApiError('Reply window closed', 409, 'REPLY_WINDOW_CLOSED');
    }
    const [{ seq }] = await tx
      .select({ seq: sql<number>`coalesce(max(${chatMessages.seq}), 0)::int` })
      .from(chatMessages)
      .where(eq(chatMessages.conversationId, conversationId));
    const [created] = await tx
      .insert(chatMessages)
      .values({
        id: newId('msg'),
        tenantId: tenant,
        conversationId,
        clientMsgId,
        seq: seq + 1,
        senderType,
        senderId,
        contentType: 'text',
        text: messageText,
      })
      .returning();
    await tx
      .update(chatRecords)
      .set({
        data: {
          ...lockedConversation.data,
          last_message: messageText,
          last_message_at: now(),
          ...(senderType === 'visitor'
            ? {
                last_inbound_at: now(),
                unread_count: Number(lockedConversation.data.unread_count ?? 0) + 1,
              }
            : {}),
        },
        updatedAt: new Date(),
      })
      .where(and(eq(chatRecords.id, conversationId), eq(chatRecords.tenantId, tenant)));
    return {
      message: created,
      duplicate: false,
      assignee: lockedConversation.data.assigned_user_id,
    };
  });
  const result = serializeMessage(row.message);
  if (!row.duplicate) {
    await publishEvent(tenant, 'message.created', result);
    if (senderType === 'visitor') void notifyInbox(tenant, row.assignee).catch(() => undefined);
  }
  return result;
}

export const chatMessageRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', requireActiveMembership);
  app.get(
    '/v1/conversations/:id/messages',
    {
      onRequest: [app.authenticate],
      schema: {
        params: paramsSchema,
        querystring: {
          type: 'object',
          properties: {
            after: { type: 'integer', minimum: 0 },
            limit: { type: 'integer', minimum: 1, maximum: 100 },
          },
        },
      },
    },
    async (request) => {
      const tenant = tenantId(request);
      const id = (request.params as { id: string }).id;
      const query = request.query as { after?: number; limit?: number };
      const limit = query.limit ?? 100;
      await findRecord(tenant, 'conversations', id);
      const rows = await db
        .select()
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.tenantId, tenant),
            eq(chatMessages.conversationId, id),
            query.after ? gt(chatMessages.seq, query.after) : undefined
          )
        )
        .orderBy(chatMessages.seq)
        .limit(limit + 1);
      return list(
        rows.slice(0, limit).map(serializeMessage),
        rows.length > limit,
        rows.length > limit ? String(rows[limit - 1].seq) : null
      );
    }
  );
  app.post(
    '/v1/conversations/:id/messages',
    { onRequest: [app.authenticate], schema: { params: paramsSchema, body: bodySchema(['text']) } },
    async (request, reply) => {
      requireEditor(request);
      reply.code(201);
      return addMessage(
        tenantId(request),
        (request.params as { id: string }).id,
        object(request.body),
        'human',
        request.user!.id
      );
    }
  );
  app.post(
    '/v1/conversations/:id/takeover',
    { onRequest: [app.authenticate], schema: { params: paramsSchema, body: bodySchema() } },
    async (request) => {
      requireEditor(request);
      const tenant = tenantId(request);
      const row = await findRecord(tenant, 'conversations', (request.params as { id: string }).id);
      const result = publicRecord(
        await patchRecord(row, { mode: 'human', assigned_user_id: request.user!.id })
      );
      await publishEvent(tenant, 'conversation.takeover', {
        id: row.id,
        user_id: request.user!.id,
      });
      return result;
    }
  );
  app.post(
    '/v1/contacts/:id/merge',
    {
      onRequest: [app.authenticate],
      schema: { params: paramsSchema, body: bodySchema(['source_id']) },
    },
    async (request) => {
      requireEditor(request);
      const tenant = tenantId(request);
      const target = await findRecord(tenant, 'contacts', (request.params as { id: string }).id);
      const source = await findRecord(tenant, 'contacts', text(object(request.body).source_id));
      if (source.id === target.id) throw new ApiError('Cannot merge a contact into itself', 422);
      const result = await db.transaction(async (tx) => {
        const rows = await tx
          .select()
          .from(chatRecords)
          .where(
            and(
              eq(chatRecords.tenantId, tenant),
              sql`${chatRecords.kind} in ('conversations', 'tickets')`,
              sql`${chatRecords.data}->>'contact_id' = ${source.id}`
            )
          );
        for (const row of rows) {
          await tx
            .update(chatRecords)
            .set({
              data: { ...row.data, contact_id: target.id, contact_name: target.data.name },
              updatedAt: new Date(),
            })
            .where(and(eq(chatRecords.id, row.id), eq(chatRecords.tenantId, tenant)));
        }
        const identities = [
          ...(Array.isArray(target.data.identities) ? target.data.identities : []),
          ...(Array.isArray(source.data.identities) ? source.data.identities : []),
        ];
        const [updated] = await tx
          .update(chatRecords)
          .set({
            data: {
              ...target.data,
              identities: [
                ...new Map(
                  identities.map((identity) => [JSON.stringify(identity), identity])
                ).values(),
              ],
              attributes: { ...object(source.data.attributes), ...object(target.data.attributes) },
              tags: [
                ...new Set([
                  ...(Array.isArray(target.data.tags) ? target.data.tags : []),
                  ...(Array.isArray(source.data.tags) ? source.data.tags : []),
                ]),
              ],
              conversations_count:
                Number(target.data.conversations_count ?? 0) +
                rows.filter((row) => row.kind === 'conversations').length,
              tickets_count:
                Number(target.data.tickets_count ?? 0) +
                rows.filter((row) => row.kind === 'tickets').length,
            },
            updatedAt: new Date(),
          })
          .where(and(eq(chatRecords.id, target.id), eq(chatRecords.tenantId, tenant)))
          .returning();
        await tx
          .delete(chatRecords)
          .where(and(eq(chatRecords.id, source.id), eq(chatRecords.tenantId, tenant)));
        return updated;
      });
      await publishEvent(tenant, 'contact.merged', { target_id: target.id, source_id: source.id });
      return publicRecord(result);
    }
  );
};
