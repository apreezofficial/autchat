import { and, eq, inArray, sql } from 'drizzle-orm';
import type { FastifyPluginAsync, FastifyReply } from 'fastify';
import { db } from '../db/index.js';
import { addOnItems, chatRecords, memberships, users } from '../db/schema.js';
import { ApiError } from '../utils/apiError.js';
import { requireActiveMembership, tenantId } from './chat/core.js';

const eligible = ['agent', 'admin'];
const states = ['available', 'away', 'offline'];

function legacy(reply: FastifyReply, url: string) {
  return reply
    .header('Deprecation', '@1795910400')
    .header('Link', '</v1/ai-assistants>; rel="successor-version"')
    .redirect(url.replace('/v1/agents', '/v1/ai-assistants'), 307);
}

export const liveAgentRoutes: FastifyPluginAsync = async (app) => {
  const authentication = { onRequest: [app.authenticate], preHandler: [requireActiveMembership] };
  app.get('/v1/agents', authentication, async (request, reply) => {
    const { q, kind } = request.query as { q?: string; kind?: string };
    if (kind === 'ai-assistant') return legacy(reply, request.url);
    const tenant = tenantId(request);
    const results = await db
      .select({
        id: memberships.id,
        user_id: users.id,
        name: users.name,
        skills: memberships.skills,
        status: memberships.availability,
        open_conversations: sql<number>`(select count(*)::int from ${chatRecords}
        where tenant_id = ${tenant} and kind = 'conversations' and data->>'status' = 'open'
        and data->>'assigned_user_id' = ${users.id})`,
      })
      .from(memberships)
      .innerJoin(users, eq(users.id, memberships.userId))
      .where(
        and(
          eq(memberships.tenantId, tenant),
          eq(memberships.status, 'active'),
          inArray(memberships.role, eligible)
        )
      );
    const [hours] = await db
      .select({ quantity: addOnItems.quantity })
      .from(addOnItems)
      .where(and(eq(addOnItems.tenantId, tenant), eq(addOnItems.addOnId, 'live')));
    const query = typeof q === 'string' ? q.trim().toLowerCase() : '';
    return {
      data: results.filter(
        (agent) =>
          !query ||
          [agent.name, ...agent.skills].some((value) => value.toLowerCase().includes(query))
      ),
      next_cursor: null,
      has_more: false,
      live_agent_hours: hours?.quantity ?? 0,
    };
  });
  app.patch('/v1/agents/:id', authentication, async (request, reply) => {
    const { id } = request.params as { id: string };
    if (id.startsWith('agt_')) return legacy(reply, request.url);
    const body = (request.body ?? {}) as { skills?: unknown; status?: unknown };
    const tenant = tenantId(request);
    const where = and(
      eq(memberships.id, id),
      eq(memberships.tenantId, tenant),
      eq(memberships.status, 'active'),
      inArray(memberships.role, eligible)
    );
    const member = await db.query.memberships.findFirst({ where });
    if (!member) throw new ApiError('Agent not found', 404);
    const admin = ['owner', 'admin'].includes(request.user!.role ?? '');
    if (!admin && (member.userId !== request.user!.id || body.skills !== undefined)) {
      throw new ApiError('You can only set your own availability', 403);
    }
    if (
      body.status !== undefined &&
      (typeof body.status !== 'string' || !states.includes(body.status))
    )
      throw new ApiError('Invalid availability', 422);
    const skills = body.skills;
    if (
      skills !== undefined &&
      (!Array.isArray(skills) ||
        skills.length > 20 ||
        skills.some((skill) => typeof skill !== 'string' || !skill.trim() || skill.length > 40))
    )
      throw new ApiError('Enter up to 20 skills of 1 to 40 characters', 422);
    const [updated] = await db
      .update(memberships)
      .set({
        ...(typeof body.status === 'string' ? { availability: body.status } : {}),
        ...(Array.isArray(skills)
          ? { skills: [...new Set(skills.map((skill: string) => skill.trim()))] }
          : {}),
        updatedAt: new Date(),
      })
      .where(where)
      .returning();
    if (!updated) throw new ApiError('Agent not found', 404);
    return { id: updated.id, skills: updated.skills, status: updated.availability };
  });
  app.post('/v1/agents', authentication, (request, reply) => legacy(reply, request.url));
  app.get('/v1/agents/:id', authentication, (request, reply) => legacy(reply, request.url));
  app.delete('/v1/agents/:id', authentication, (request, reply) => legacy(reply, request.url));
  app.post('/v1/agents/:id/publish', authentication, (request, reply) =>
    legacy(reply, request.url)
  );
};
