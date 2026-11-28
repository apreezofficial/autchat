import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { tenants } from '../../db/schema.js';
import { ApiError } from '../../utils/apiError.js';
import { requireActiveMembership, requireAdmin, tenantId } from '../chat/core.js';

export const DEFAULT_AUTO_REPLY =
  'Hi {{ name }},\n\nYour message has been received and is being reviewed by our team.\nFor your reference, this ticket id is #{{ ticketId }}.';

const ALLOWED_VARIABLES = new Set(['name', 'ticketId']);

/** Checks that only the supported {{ variables }} are used. Unknown variables are rejected early. */
export function validateTemplate(text: string): void {
  for (const match of text.matchAll(/{{\s*([^}]+?)\s*}}/g)) {
    if (!ALLOWED_VARIABLES.has(match[1]))
      throw new ApiError(`Unknown variable {{ ${match[1]} }}`, 422, 'VALIDATION_FAILED');
  }
}

export function renderTicketReply(template: string, name: string, ticketNumber: number) {
  const values = { name: name || 'there', ticketId: String(ticketNumber) };
  return template.replace(
    /{{\s*(name|ticketId)\s*}}/g,
    (_, key: keyof typeof values) => values[key]
  );
}

export const ticketSettingsRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  const read = async (tenant: string) => {
    const [row] = await db
      .select({ settings: tenants.settings })
      .from(tenants)
      .where(eq(tenants.id, tenant))
      .limit(1);
    const stored = (row?.settings?.ticket ?? {}) as { html_view?: boolean; auto_reply?: string };
    return {
      forwarding_email: `tickets@${tenant
        .replace(/[^a-z0-9]/gi, '')
        .slice(0, 12)
        .toLowerCase()}.autchat.email`,
      html_view: stored.html_view ?? true,
      auto_reply: stored.auto_reply ?? DEFAULT_AUTO_REPLY,
      auto_reply_max: 1000,
    };
  };

  app.get('/v1/ticket-settings', { onRequest: [app.authenticate] }, async (request) => {
    await requireActiveMembership(request);
    return read(tenantId(request));
  });

  app.put('/v1/ticket-settings', { onRequest: [app.authenticate] }, async (request) => {
    await requireActiveMembership(request);
    requireAdmin(request);
    const body = (request.body ?? {}) as { html_view?: unknown; auto_reply?: unknown };
    const tenant = tenantId(request);
    const current = (await read(tenant)) as { html_view: boolean; auto_reply: string };

    const html_view = typeof body.html_view === 'boolean' ? body.html_view : current.html_view;
    const auto_reply = typeof body.auto_reply === 'string' ? body.auto_reply : current.auto_reply;
    if (auto_reply.length > 1000)
      throw new ApiError('Auto-reply must be 1000 characters or fewer', 422, 'VALIDATION_FAILED');
    validateTemplate(auto_reply);

    const [row] = await db
      .select({ settings: tenants.settings })
      .from(tenants)
      .where(eq(tenants.id, tenant))
      .limit(1);
    await db
      .update(tenants)
      .set({
        settings: { ...(row?.settings ?? {}), ticket: { html_view, auto_reply } },
        updatedAt: new Date(),
      })
      .where(eq(tenants.id, tenant));
    return read(tenant);
  });
};
