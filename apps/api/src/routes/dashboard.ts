import { sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { ApiError } from '../utils/apiError.js';
import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
export const dashboardRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  app.get('/v1/analytics/overview', { onRequest: [app.authenticate] }, async (request) => {
    const tenant = request.user?.tenantId;
    if (!tenant) throw new ApiError('Workspace access required', 403);
    const range = (request.query as { range?: string }).range ?? '7d';
    const hours = ({ '24h': 24, '7d': 168, '14d': 336, '30d': 720 } as Record<string, number>)[
      range
    ];
    if (!Object.hasOwn({ '24h': true, '7d': true, '14d': true, '30d': true }, range)) {
      throw new ApiError('Choose 24h, 7d, 14d, or 30d', 422);
    }
    const since = new Date(Date.now() - hours * 3_600_000).toISOString();
    const { rows } = await db.execute(sql`
      with conversations as (
        select id, data, "createdAt" as created_at from chat_records
        where tenant_id = ${tenant} and kind = 'conversations' and "createdAt" >= ${since}::timestamptz
      ), measures as (
        select c.*,
          exists(select 1 from chat_events e where e.tenant_id = ${tenant}
            and e.type = 'conversation.takeover' and e.data->>'id' = c.id) as handed_off,
          min(m."createdAt") filter (where m.sender_type in ('ai','human')
            and m.content_type <> 'note' and m.status not in ('failed','pending')) as first_reply,
          bool_or(m.sender_type = 'ai' and m.content_type <> 'note'
            and m.status not in ('failed','pending')) as ai_reply,
          bool_or(m.sender_type = 'human' and m.content_type <> 'note'
            and m.status not in ('failed','pending')) as human_reply
        from conversations c left join chat_messages m on m.conversation_id = c.id and m.tenant_id = ${tenant}
        group by c.id, c.data, c.created_at
      )
      select count(*)::int as conversations,
        round((percentile_cont(.5) within group (order by
          extract(epoch from first_reply - created_at)) filter (where first_reply >= created_at))::numeric, 2)::float8 as first_response_seconds,
        (count(*) filter (where data->>'status' in ('resolved','closed') and ai_reply
          and not coalesce(human_reply, false) and not handed_off))::float8
          / nullif(count(*) filter (where data->>'status' in ('resolved','closed')), 0) as ai_resolution_rate,
        (count(*) filter (where handed_off))::float8 / nullif(count(*), 0) as handoff_rate,
        (select count(*)::int from chat_records where tenant_id = ${tenant}
          and kind = 'tickets' and data->>'status' = 'open') as open_tickets,
        (select avg((data->>'rating')::numeric)::float8 from chat_records where tenant_id = ${tenant}
          and kind = 'feedback' and "createdAt" >= ${since}::timestamptz and data->>'rating' ~ '^[1-5]$') as csat,
        (select coalesce(json_agg(item order by item.channel), '[]'::json) from (
          select data->>'channel' as channel, count(*)::int as count from conversations
          where data->>'channel' is not null group by 1) item) as by_channel,
        (select coalesce(json_agg(item order by item.date), '[]'::json) from (
          select to_char(created_at, 'YYYY-MM-DD') as date, count(*)::int as conversations
          from conversations group by 1) item) as daily
      from measures
    `);
    return { range, ...rows[0] };
  });
};
