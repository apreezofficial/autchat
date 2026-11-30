import { createHash, timingSafeEqual } from 'node:crypto';
import type { FastifyPluginAsync, FastifyRequest } from 'fastify';
import { and, desc, eq, gt } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { chatMessages, chatRecords, tenants } from '../../db/schema.js';
import { ApiError } from '../../utils/apiError.js';
import { replyWithGroq } from '../../services/groq.js';
import { addMessage } from './messages.js';
import {
  bodySchema,
  createRecord,
  findRecord,
  list,
  newId,
  now,
  object,
  paramsSchema,
  patchRecord,
  publicRecord,
  publishEvent,
  secret,
  text,
} from './core.js';

const hash = (value: string) => createHash('sha256').update(value).digest('hex');

export const widgetPublicKey = (tenantId: string) => `pk_live_${hash(tenantId).slice(0, 16)}`;

async function widgetTenant(request: FastifyRequest): Promise<string> {
  const key =
    text(request.headers['x-public-key']) ||
    text((request.query as { key?: string } | undefined)?.key);
  if (!key.startsWith('pk_live_')) throw new ApiError('Public key required', 401, 'UNAUTHORIZED');
  const rows = await db
    .select({ id: tenants.id, allowedDomains: tenants.allowedDomains })
    .from(tenants);
  const tenant = rows.find((row) => widgetPublicKey(row.id) === key);
  if (!tenant) throw new ApiError('Invalid public key', 401, 'UNAUTHORIZED');
  const origin = text(request.headers.origin);
  if (origin && tenant.allowedDomains.length) {
    let hostname = '';
    try {
      hostname = new URL(origin).hostname.toLowerCase();
    } catch {
      throw new ApiError('Invalid origin', 403);
    }
    if (
      !tenant.allowedDomains.some(
        (domain) => hostname === domain || hostname.endsWith(`.${domain}`)
      )
    )
      throw new ApiError('Origin not allowed', 403);
  }
  return tenant.id;
}

function verifyVisitor(request: FastifyRequest, hashValue: unknown): void {
  const bearer = text(request.headers.authorization).replace(/^Bearer\s+/i, '');
  const provided = hash(bearer);
  const expected = text(hashValue);
  if (!bearer || !expected || !timingSafeEqual(Buffer.from(provided), Buffer.from(expected)))
    throw new ApiError('Visitor token required', 401, 'UNAUTHORIZED');
}

export const chatWidgetRoutes: FastifyPluginAsync = async (app) => {
  app.post(
    '/v1/widget/conversations',
    { schema: { body: bodySchema() } },
    async (request, reply) => {
      const tenant = await widgetTenant(request);
      const body = object(request.body);
      const contact = await createRecord(tenant, 'contacts', 'con', {
        name: text(body.name) || 'Visitor',
        email: text(body.email) || null,
        phone: null,
        external_id: text(body.external_id) || null,
        identities: [],
        attributes: {},
        tags: [],
        conversations_count: 1,
        tickets_count: 0,
        first_seen_at: now(),
        last_seen_at: now(),
      });
      const visitorToken = secret('vis');
      const conversation = await createRecord(tenant, 'conversations', 'cnv', {
        contact_id: contact.id,
        contact_name: contact.data.name,
        channel: 'web',
        status: 'open',
        mode: 'ai',
        agent_id: null,
        agent_name: null,
        assigned_user_id: null,
        ticket_id: null,
        priority: 'normal',
        tags: [],
        unread_count: 0,
        last_message: '',
        last_message_at: now(),
        visitor_token_hash: hash(visitorToken),
      });
      await publishEvent(tenant, 'conversation.created', { id: conversation.id });
      reply.code(201);
      const { visitor_token_hash: _hidden, ...result } = publicRecord(conversation);
      return { ...result, visitor_token: visitorToken };
    }
  );
  app.post(
    '/v1/widget/conversations/:id/messages',
    { schema: { params: paramsSchema, body: bodySchema(['text']) } },
    async (request, reply) => {
      const tenant = await widgetTenant(request);
      const conversation = await findRecord(
        tenant,
        'conversations',
        (request.params as { id: string }).id
      );
      verifyVisitor(request, conversation.data.visitor_token_hash);
      reply.code(201);
      const message = await addMessage(
        tenant,
        conversation.id,
        object(request.body),
        'visitor',
        null
      );
      try {
        return {
          ...message,
          assistant_reply: await replyWithGroq(tenant, conversation, message.id),
        };
      } catch (error) {
        request.log.warn(
          {
            conversationId: conversation.id,
            errorName: error instanceof Error ? error.name : 'Error',
            // Messages here are short status text such as "Groq returned HTTP 404", never keys.
            reason: error instanceof Error ? error.message.slice(0, 200) : undefined,
          },
          'Assistant reply unavailable'
        );
        return { ...message, assistant_reply: null };
      }
    }
  );
  // The visitor reads the conversation (including replies from the team) with the same token it was given.
  app.get(
    '/v1/widget/conversations/:id/messages',
    {
      schema: {
        params: paramsSchema,
        querystring: {
          type: 'object',
          properties: { after: { type: 'integer', minimum: 0 } },
        },
      },
    },
    async (request) => {
      const tenant = await widgetTenant(request);
      const conversation = await findRecord(
        tenant,
        'conversations',
        (request.params as { id: string }).id
      );
      verifyVisitor(request, conversation.data.visitor_token_hash);
      const after = (request.query as { after?: number }).after;
      const rows = await db
        .select()
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.tenantId, tenant),
            eq(chatMessages.conversationId, conversation.id),
            after ? gt(chatMessages.seq, after) : undefined
          )
        )
        .orderBy(chatMessages.seq)
        .limit(100);
      return list(
        rows
          .filter((row) => row.contentType === 'text')
          .map(({ id, seq, senderType, text, createdAt }) => ({
            id,
            seq,
            sender_type: senderType,
            text,
            created_at: createdAt.toISOString(),
          }))
      );
    }
  );
  // "What's new": the updates this workspace has published.
  app.get('/v1/widget/updates', async (request) => {
    const tenant = await widgetTenant(request);
    const rows = await db
      .select()
      .from(chatRecords)
      .where(and(eq(chatRecords.tenantId, tenant), eq(chatRecords.kind, 'widget-updates')))
      .orderBy(desc(chatRecords.createdAt))
      .limit(20);
    return list(
      rows.map((r) => ({
        id: r.id,
        title: String(r.data.title ?? ''),
        body: String(r.data.body ?? ''),
        tag: String(r.data.tag ?? 'update'),
        date: r.createdAt.toISOString(),
        reactions: (r.data.reactions as Record<string, number> | undefined) ?? {},
      }))
    );
  });
  // Ideas board: what visitors have suggested, most voted first.
  app.get('/v1/widget/feedback', async (request) => {
    const tenant = await widgetTenant(request);
    const rows = await db
      .select()
      .from(chatRecords)
      .where(and(eq(chatRecords.tenantId, tenant), eq(chatRecords.kind, 'feedback')))
      .orderBy(desc(chatRecords.createdAt))
      .limit(100);
    return list(
      rows
        .map((r) => ({
          id: r.id,
          title: String(r.data.title ?? ''),
          body: String(r.data.body ?? ''),
          votes: Number(r.data.votes ?? 0),
          status: ['planned', 'shipped'].includes(String(r.data.status))
            ? String(r.data.status)
            : 'open',
          created_at: r.createdAt.toISOString(),
        }))
        .sort((a, b) => b.votes - a.votes)
    );
  });
  app.post(
    '/v1/widget/feedback',
    { schema: { body: bodySchema(['title', 'body']) } },
    async (request, reply) => {
      const tenant = await widgetTenant(request);
      const body = object(request.body);
      const feedback = await createRecord(tenant, 'feedback', 'fb', {
        title: text(body.title),
        body: text(body.body),
        votes: 0,
      });
      await publishEvent(tenant, 'feedback.created', { id: feedback.id });
      reply.code(201);
      return publicRecord(feedback);
    }
  );
  app.post(
    '/v1/widget/feedback/:id/vote',
    { schema: { params: paramsSchema, body: bodySchema() } },
    async (request) => {
      const tenant = await widgetTenant(request);
      const feedback = await findRecord(tenant, 'feedback', (request.params as { id: string }).id);
      const remove = object(request.body).remove === true;
      return publicRecord(
        await patchRecord(feedback, {
          votes: Math.max(0, Number(feedback.data.votes ?? 0) + (remove ? -1 : 1)),
        })
      );
    }
  );
  app.post(
    '/v1/widget/updates/:id/reactions',
    { schema: { params: paramsSchema, body: bodySchema(['reaction']) } },
    async (request) => {
      const tenant = await widgetTenant(request);
      const body = object(request.body);
      const reaction = text(body.reaction);
      if (!['👍', '🎉', '❤️', '🔥'].includes(reaction))
        throw new ApiError('Unknown reaction', 422, 'VALIDATION_FAILED');
      const update = await findRecord(
        tenant,
        'widget-updates',
        (request.params as { id: string }).id
      );
      const counts = { ...((update.data.reactions as Record<string, number> | undefined) ?? {}) };
      counts[reaction] = Math.max(0, (counts[reaction] ?? 0) + (body.remove === true ? -1 : 1));
      await patchRecord(update, { reactions: counts });
      await publishEvent(tenant, 'widget.update.reaction', { update_id: update.id, reaction });
      return { ok: true, reactions: counts };
    }
  );
};
