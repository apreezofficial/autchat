import type { FastifyPluginAsync } from 'fastify';
import { and, eq, sql } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { chatCounters, chatRecords, tenants } from '../../db/schema.js';
import { addMessage } from './messages.js';
import { DEFAULT_AUTO_REPLY, renderTicketReply } from '../workspace/ticket-settings.js';
import { sendTicketReply } from '../../utils/email.js';
import { ApiError } from '../../utils/apiError.js';
import {
  bodySchema,
  bumpContactCount,
  createRecord,
  deleteRecord,
  findRecord,
  getRecords,
  list,
  newId,
  now,
  object,
  paramsSchema,
  patchRecord,
  publicRecord,
  publishEvent,
  requireActiveMembership,
  requireAdmin,
  requireEditor,
  tenantId,
  text,
  type ChatKind,
} from './core.js';

const channelTypes = [
  'web',
  'mobile',
  'whatsapp',
  'telegram',
  'messenger',
  'instagram',
  'sms',
  'email',
];
const createFields: Record<string, string[]> = {
  conversations: ['contact_name', 'contact_id', 'channel', 'last_message', 'last_message_at'],
  tickets: [
    'subject',
    'description',
    'priority',
    'contact_id',
    'contact_name',
    'conversation_id',
    'category',
    'tags',
  ],
  contacts: ['name', 'email', 'phone', 'external_id', 'attributes', 'tags'],
  'ai-assistants': [
    'name',
    'type',
    'tone',
    'response_delay',
    'instructions',
    'languages',
    'model',
    'status',
    'knowledge_base_ids',
    'tools',
    'fallback_agent_id',
  ],
  'knowledge-bases': ['name', 'offline_safe'],
  channels: ['name', 'type', 'default_agent_id'],
};
const patchFields: Record<string, string[]> = {
  conversations: [
    'status',
    'mode',
    'assigned_user_id',
    'agent_id',
    'priority',
    'tags',
    'unread_count',
  ],
  tickets: [
    'subject',
    'description',
    'status',
    'priority',
    'category',
    'assignee_id',
    'assignee_name',
    'tags',
  ],
  contacts: ['name', 'email', 'phone', 'external_id', 'attributes', 'tags'],
  'ai-assistants': [
    'name',
    'type',
    'status',
    'tone',
    'response_delay',
    'instructions',
    'languages',
    'model',
    'knowledge_base_ids',
    'tools',
    'fallback_agent_id',
  ],
  'knowledge-bases': ['name', 'offline_safe'],
  channels: ['name', 'status', 'default_agent_id'],
};
const enums: Record<string, string[]> = {
  channel: channelTypes,
  type: channelTypes,
  priority: ['low', 'normal', 'high', 'urgent'],
  tone: ['friendly', 'formal', 'concise', 'playful', 'empathetic'],
  response_delay: ['instant', 'fixed', 'human_like'],
};

function cleanInput(kind: ChatKind, body: Record<string, unknown>, mode: 'create' | 'patch') {
  const fields = mode === 'create' ? createFields[kind] : patchFields[kind];
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body)) {
    if (!fields?.includes(key)) throw new ApiError(`Field ${key} cannot be changed`, 422);
    if (value === undefined) continue;
    if (['tags', 'languages', 'knowledge_base_ids', 'tools'].includes(key)) {
      if (!Array.isArray(value) || !value.every((item) => typeof item === 'string'))
        throw new ApiError(`${key} must be an array of strings`, 422);
    } else if (key === 'attributes') {
      if (!value || typeof value !== 'object' || Array.isArray(value))
        throw new ApiError('attributes must be an object', 422);
    } else if (key === 'offline_safe') {
      if (typeof value !== 'boolean') throw new ApiError('offline_safe must be a boolean', 422);
    } else if (key === 'unread_count') {
      if (!Number.isInteger(value) || Number(value) < 0)
        throw new ApiError('unread_count must be a nonnegative integer', 422);
    } else if (value !== null && typeof value !== 'string')
      throw new ApiError(`${key} must be a string`, 422);
    if (typeof value === 'string' && value.length > 10000)
      throw new ApiError(`${key} is too long`, 422);
    cleaned[key] = value;
  }
  if (
    kind === 'ai-assistants' &&
    cleaned.type !== undefined &&
    !['triage', 'support', 'payment', 'sales', 'onboarding', 'custom'].includes(
      String(cleaned.type)
    )
  )
    throw new ApiError('Invalid agent type', 422);
  for (const [field, allowed] of Object.entries(enums)) {
    if (
      cleaned[field] !== undefined &&
      !(kind === 'ai-assistants' && field === 'type') &&
      !(kind === 'channels' && field !== 'type') &&
      !allowed.includes(String(cleaned[field]))
    )
      throw new ApiError(`Invalid ${field}`, 422);
  }
  const statuses: Record<string, string[]> = {
    conversations: ['open', 'pending', 'resolved', 'closed', 'snoozed'],
    tickets: ['open', 'pending', 'on_hold', 'resolved', 'closed'],
    'ai-assistants': ['draft', 'active', 'disabled'],
    channels: ['connecting', 'active', 'error', 'disconnected', 'pending_approval'],
  };
  if (cleaned.status !== undefined && !statuses[kind]?.includes(String(cleaned.status)))
    throw new ApiError('Invalid status', 422);
  if (cleaned.mode !== undefined && !['ai', 'human', 'copilot'].includes(String(cleaned.mode)))
    throw new ApiError('Invalid mode', 422);
  if (cleaned.channel !== undefined && !channelTypes.includes(String(cleaned.channel)))
    throw new ApiError('Invalid channel', 422);
  return cleaned;
}
const definitions: { kind: ChatKind; prefix: string; required: string[]; admin?: boolean }[] = [
  { kind: 'conversations', prefix: 'cnv', required: ['contact_name'] },
  { kind: 'tickets', prefix: 'tkt', required: ['subject'] },
  { kind: 'contacts', prefix: 'con', required: ['name'] },
  { kind: 'ai-assistants', prefix: 'agt', required: ['name'], admin: true },
  { kind: 'knowledge-bases', prefix: 'kb', required: ['name'] },
  { kind: 'channels', prefix: 'chn', required: ['name', 'type'], admin: true },
];

function values(kind: ChatKind, body: Record<string, unknown>): Record<string, unknown> {
  const base = { ...body };
  if (kind === 'contacts')
    return {
      ...base,
      email: text(base.email) || null,
      phone: text(base.phone) || null,
      external_id: text(base.external_id) || null,
      identities: [],
      attributes: object(base.attributes),
      tags: Array.isArray(base.tags) ? base.tags : [],
      conversations_count: 0,
      tickets_count: 0,
      first_seen_at: now(),
      last_seen_at: now(),
    };
  if (kind === 'conversations')
    return {
      ...base,
      contact_id: text(base.contact_id),
      channel: text(base.channel) || 'web',
      status: 'open',
      mode: 'human',
      agent_id: null,
      agent_name: null,
      assigned_user_id: null,
      ticket_id: null,
      priority: 'normal',
      tags: [],
      unread_count: 0,
      last_message: text(base.last_message),
      last_message_at: now(),
    };
  if (kind === 'tickets')
    return {
      ...base,
      number: 0,
      description: text(base.description),
      status: 'open',
      priority: text(base.priority) || 'normal',
      category: null,
      contact_id: text(base.contact_id),
      contact_name: text(base.contact_name) || 'Unknown',
      conversation_id: text(base.conversation_id) || null,
      assignee_id: null,
      assignee_name: null,
      created_by: 'human',
      tags: [],
      sla_due_at: null,
      sla_breached: false,
      resolved_at: null,
    };
  if (kind === 'ai-assistants')
    return {
      ...base,
      type: text(base.type) || 'support',
      status: text(base.status) || 'draft',
      version: 1,
      tone: text(base.tone) || 'friendly',
      response_delay: text(base.response_delay) || 'human_like',
      languages: Array.isArray(base.languages) ? base.languages : ['en'],
      model: text(base.model) || 'default-large',
      knowledge_base_ids: Array.isArray(base.knowledge_base_ids) ? base.knowledge_base_ids : [],
      tools: Array.isArray(base.tools) ? base.tools : [],
      fallback_agent_id: text(base.fallback_agent_id) || null,
    };
  if (kind === 'knowledge-bases')
    return {
      ...base,
      sources_count: 0,
      chunks_count: 0,
      status: 'ready',
      offline_safe: base.offline_safe === true,
    };
  if (kind === 'channels') {
    if (!channelTypes.includes(text(base.type))) throw new ApiError('Invalid channel type', 422);
    return {
      type: base.type,
      name: base.name,
      status: 'connecting',
      default_agent_id: null,
      last_event_at: null,
      last_error: null,
    };
  }
  return base;
}

export const chatRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', requireActiveMembership);
  for (const definition of definitions) {
    const { kind, prefix, required, admin } = definition;
    const path = `/v1/${kind}`;
    app.get(
      path,
      {
        onRequest: [app.authenticate],
        schema: {
          querystring: {
            type: 'object',
            properties: {
              q: { type: 'string' },
              cursor: { type: 'string' },
              limit: { type: 'integer', minimum: 1, maximum: 100 },
            },
          },
        },
      },
      async (request) => {
        const q = request.query as { q?: string; cursor?: string; limit?: number };
        return getRecords(tenantId(request), kind, q.q, q.cursor, q.limit);
      }
    );
    app.get(
      `${path}/:id`,
      { onRequest: [app.authenticate], schema: { params: paramsSchema } },
      async (request) =>
        publicRecord(
          await findRecord(tenantId(request), kind, (request.params as { id: string }).id)
        )
    );
    app.post(
      path,
      { onRequest: [app.authenticate], schema: { body: bodySchema(required) } },
      async (request, reply) => {
        if (admin) requireAdmin(request);
        else requireEditor(request);
        const tenant = tenantId(request);
        const body = cleanInput(kind, object(request.body), 'create');
        const data = values(kind, body);
        if (kind === 'conversations' && text(data.contact_id))
          await findRecord(tenant, 'contacts', text(data.contact_id));
        const conversation =
          kind === 'tickets' && text(data.conversation_id)
            ? await findRecord(tenant, 'conversations', text(data.conversation_id))
            : null;
        if (conversation) data.contact_id = conversation.data.contact_id;
        const ticketContact =
          kind === 'tickets' && text(data.contact_id)
            ? await findRecord(tenant, 'contacts', text(data.contact_id))
            : null;
        if (ticketContact) data.contact_name = text(ticketContact.data.name);
        if (kind === 'conversations' && !text(data.contact_id)) {
          const contact = await createRecord(
            tenant,
            'contacts',
            'con',
            values('contacts', { name: text(data.contact_name) })
          );
          data.contact_id = contact.id;
        }
        if (kind === 'tickets') {
          const [counter] = await db
            .insert(chatCounters)
            .values({ tenantId: tenant, nextTicketNumber: 2 })
            .onConflictDoUpdate({
              target: chatCounters.tenantId,
              set: { nextTicketNumber: sql`${chatCounters.nextTicketNumber} + 1` },
            })
            .returning({ next: chatCounters.nextTicketNumber });
          data.number = counter.next - 1;
        }
        const row = await createRecord(tenant, kind, prefix, data);
        if (kind === 'conversations')
          await bumpContactCount(tenant, text(data.contact_id), 'conversations_count', 1);
        if (kind === 'tickets')
          await bumpContactCount(tenant, text(data.contact_id), 'tickets_count', 1);
        await publishEvent(
          tenant,
          `${kind === 'ai-assistants' ? 'agent' : kind.slice(0, -1)}.created`,
          { id: row.id }
        );
        if (kind === 'tickets' && (conversation || ticketContact?.data.email)) {
          if (conversation) await patchRecord(conversation, { ticket_id: row.id });
          const workspace = await db.query.tenants.findFirst({ where: eq(tenants.id, tenant) });
          const settings = workspace?.settings.ticket as { auto_reply?: string } | undefined;
          const message = renderTicketReply(
            settings?.auto_reply ?? DEFAULT_AUTO_REPLY,
            text(data.contact_name),
            Number(data.number)
          ).trim();
          if (message) {
            try {
              if (conversation && conversation.data.channel !== 'email')
                await addMessage(
                  tenant,
                  conversation.id,
                  { text: message, client_msg_id: `ticket-ack:${row.id}` },
                  'system',
                  null
                );
              else if (workspace && typeof ticketContact?.data.email === 'string') {
                await sendTicketReply(ticketContact.data.email, workspace.name, {
                  id: row.id,
                  number: Number(data.number),
                  message,
                });
              }
            } catch (error) {
              request.log.warn(
                { err: error, ticketId: row.id },
                'Ticket acknowledgement could not be posted'
              );
            }
          }
        }
        reply.code(201);
        return publicRecord(row);
      }
    );
    app.patch(
      `${path}/:id`,
      { onRequest: [app.authenticate], schema: { params: paramsSchema, body: bodySchema() } },
      async (request) => {
        if (admin) requireAdmin(request);
        else requireEditor(request);
        const tenant = tenantId(request);
        const row = await findRecord(tenant, kind, (request.params as { id: string }).id);
        const patch = cleanInput(kind, object(request.body), 'patch');
        if (kind === 'conversations' && patch.agent_id)
          await findRecord(tenant, 'ai-assistants', String(patch.agent_id));
        if (kind === 'tickets' && patch.status === 'resolved') patch.resolved_at = now();
        const updated = await patchRecord(row, patch);
        await publishEvent(
          tenant,
          `${kind === 'ai-assistants' ? 'agent' : kind.slice(0, -1)}.updated`,
          { id: row.id }
        );
        return publicRecord(updated);
      }
    );
    app.delete(
      `${path}/:id`,
      { onRequest: [app.authenticate], schema: { params: paramsSchema } },
      async (request) => {
        if (admin) requireAdmin(request);
        else requireEditor(request);
        const tenant = tenantId(request);
        const row = await findRecord(tenant, kind, (request.params as { id: string }).id);
        if (kind === 'contacts') {
          const related = await db
            .select({ id: chatRecords.id })
            .from(chatRecords)
            .where(
              and(
                eq(chatRecords.tenantId, tenant),
                sql`${chatRecords.kind} in ('conversations', 'tickets')`,
                sql`${chatRecords.data}->>'contact_id' = ${row.id}`
              )
            )
            .limit(1);
          if (related.length)
            throw new ApiError('Contact has conversations or tickets; merge it first', 409);
        }
        const result = await deleteRecord(row);
        if (kind === 'conversations')
          await bumpContactCount(tenant, text(row.data.contact_id), 'conversations_count', -1);
        if (kind === 'tickets')
          await bumpContactCount(tenant, text(row.data.contact_id), 'tickets_count', -1);
        await publishEvent(
          tenant,
          `${kind === 'ai-assistants' ? 'agent' : kind.slice(0, -1)}.deleted`,
          { id: row.id }
        );
        return result;
      }
    );
  }

  app.post(
    '/v1/ai-assistants/:id/publish',
    { onRequest: [app.authenticate], schema: { params: paramsSchema, body: bodySchema() } },
    async (request) => {
      requireAdmin(request);
      const tenant = tenantId(request);
      const row = await findRecord(tenant, 'ai-assistants', (request.params as { id: string }).id);
      const version = Number(row.data.version ?? 0) + 1;
      const updated = await patchRecord(row, { status: 'active', version });
      await createRecord(tenant, 'agent-versions', 'av', {
        agent_id: row.id,
        version,
        config: updated.data,
      });
      await publishEvent(tenant, 'agent.published', { id: row.id, version });
      return publicRecord(updated);
    }
  );

  app.post(
    '/v1/knowledge-bases/:id/sources/url',
    { onRequest: [app.authenticate], schema: { params: paramsSchema, body: bodySchema(['url']) } },
    async (request, reply) => {
      requireEditor(request);
      const tenant = tenantId(request);
      const base = await findRecord(
        tenant,
        'knowledge-bases',
        (request.params as { id: string }).id
      );
      const url = text(object(request.body).url);
      try {
        if (!['http:', 'https:'].includes(new URL(url).protocol)) throw new Error();
      } catch {
        throw new ApiError('Invalid URL', 422);
      }
      const source = await createRecord(tenant, 'knowledge-sources', 'src', {
        knowledge_base_id: base.id,
        type: 'url',
        url,
        name: url,
        status: 'queued',
        offline_safe: false,
      });
      await patchRecord(base, {
        sources_count: Number(base.data.sources_count ?? 0) + 1,
        status: 'indexing',
      });
      reply.code(202);
      return { ...publicRecord(source), job_id: newId('job') };
    }
  );
  app.get(
    '/v1/knowledge-bases/:id/sources',
    { onRequest: [app.authenticate], schema: { params: paramsSchema } },
    async (request) => {
      const tenant = tenantId(request);
      const base = await findRecord(
        tenant,
        'knowledge-bases',
        (request.params as { id: string }).id
      );
      const rows = await db
        .select()
        .from(chatRecords)
        .where(and(eq(chatRecords.tenantId, tenant), eq(chatRecords.kind, 'knowledge-sources')));
      return list(rows.filter((row) => row.data.knowledge_base_id === base.id).map(publicRecord));
    }
  );
};
