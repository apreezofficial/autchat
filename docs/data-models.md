# Data models and flows for the backend

The web app's types live in `apps/web/lib/models.ts` (source of truth for field names and enums). This document explains
how the pieces relate, the rules to enforce, and which requests the web app already sends.

**See the real requests:** run the web app, use it (sign up, onboard, click around the dashboard), then open
`/dev/api-log`. It lists every endpoint with request and response bodies, and marks each as **sample** (your API has no
route yet, the app continued with sample data) or **implemented**. Download the JSON to diff against your routes.

While you build, the web app sends each request to `NEXT_PUBLIC_API_URL` first. If your route answers with a normal
response it is used; if it returns 404/501 or is unreachable the app falls back to sample data
(`NEXT_PUBLIC_API_BYPASS=true`, the default). Set it to `false` to see real errors.

Conventions: JSON, `snake_case`, ids are prefixed strings (`usr_`, `ten_`, `cnv_`, `tkt_`, `agt_`...), ISO 8601 UTC dates,
lists return `{ data: [], next_cursor, has_more }`, errors return `{ error: { code, message, details?, request_id? } }`.
Every row except `User` carries `tenant_id`; every query must filter by it.

## Build order (what the dashboard needs first)

1. **Identity:** `users`, `tenants`, `memberships`, `sessions`, `otp_codes`, `oauth_accounts`, `mfa_factors`, `api_keys`.
2. **Customers:** `contacts`, `contact_identities`, `conversations`, `messages`.
3. **Support:** `tickets`, `ticket_events`.
4. **AI:** `agents`, `agent_versions`, `knowledge_bases`, `knowledge_sources`, `knowledge_chunks`.
5. **Integrations:** `channel_connections`, `webhooks`, `webhook_deliveries`, `events`.
6. **Billing and settings:** `subscriptions`, `usage_counters`, `widget_settings`, `audit_logs`.

## Identity

### users

`id, email (unique, lowercase), name, avatar_url, email_verified_at, mfa_enabled, locale, created_at`.
No password column: sign-in is an emailed code or magic link, or OAuth (Google, GitHub).

### tenants

`id, name, slug (unique), plan (free|growth|enterprise), timezone, locale, retention_days, mfa_required, allowed_domains[],
website, onboarded (bool), created_at`.
`onboarded=false` sends the user to `/onboarding` after sign-in. `PATCH /tenant {onboarded:true}` finishes it.

### memberships (the API calls them members)

`id, tenant_id, user_id, role (owner|admin|agent|viewer), status (active|invited|suspended), skills[], last_active_at`.
Unique `(tenant_id, user_id)`. A user can belong to many tenants. Exactly one `owner` per tenant at creation.
`POST /invitations {email, role}` creates an `invited` membership and emails a link.

### sessions

`id, user_id, refresh_token_hash, device, ip, created_at, last_used_at, revoked_at`. Refresh tokens rotate on every use;
reuse of an old token revokes the whole family. Access token: JWT, 15 minutes, carries `user_id`, `tenant_id`, `role`.

### otp_codes

`id, email, code_hash, purpose (login|register), payload (name, tenant_name for register), expires_at (10 min),
attempts, consumed_at`. One email carries both the 6-digit code and a magic link (`/auth/verify?token=`).
`/auth/otp/request` returns the same response whether or not the account exists. Max 5 attempts, resend after 30 s.
On `register`, the user and tenant are created at verification time and the response has `is_new_user: true`.

### oauth_accounts / mfa_factors

`oauth_accounts: id, user_id, provider (google|github), provider_user_id, email`.
`mfa_factors: id, user_id, type (totp|passkey|backup_code), secret_encrypted, verified_at`.
Login returns `{ mfa_required: true, challenge_token, methods[] }` when a factor exists.

### api_keys

`id, tenant_id, name, type (public|secret), prefix, hash, scopes[], last_used_at, created_at, revoked_at`.
The full secret is returned once on create (`secret` in the 201 body). Public keys (`pk_`) are restricted by
`tenants.allowed_domains`.

## Customers

### contacts and contact_identities

`contacts: id, tenant_id, name, email, phone, external_id, attributes (jsonb), tags[], first_seen_at, last_seen_at`.
`contact_identities: id, contact_id, channel, external_id`, unique `(tenant_id, channel, external_id)`.
One person, many identities. Merging contacts moves identities, conversations and tickets to the survivor.
`conversations_count` and `tickets_count` in the API are computed.

### conversations

`id, tenant_id, contact_id, channel, status (open|pending|resolved|closed|snoozed), mode (ai|human|copilot), agent_id,
assigned_user_id, ticket_id, priority, tags[], last_inbound_at, reply_window_expires_at, created_at`.
Index `(tenant_id, status, last_message_at desc)`. `unread_count`, `last_message`, `last_message_at` are derived.
Channels with reply windows (WhatsApp, Messenger, Instagram) must reject free-form sends after the window with
`409 reply_window_closed`.

### messages

`id, conversation_id, seq (per conversation, gap-free), client_msg_id, external_message_id, sender_type
(visitor|ai|human|system), sender_id, content_type, text, attachments[], status, source (cloud|on_device), created_at`.
Unique `(conversation_id, client_msg_id)` makes sends idempotent. Unique `(channel, external_message_id)` dedupes
platform webhooks. Order by `seq`.

## Support

### tickets

`id, tenant_id, number (per-tenant sequence), subject, description, status (open|pending|on_hold|resolved|closed),
priority, category, contact_id, conversation_id, assignee_id, created_by (ai|human|rule|form|email|api), tags[],
sla_due_at, resolved_at, created_at`. `sla_breached` is derived. Changing `status` notifies the contact on the channel
they used. A reply on a resolved ticket reopens it. Keep a `ticket_events` table (status/assignee/priority changes,
comments) for the timeline.

## AI

### agents (+ agent_versions)

`id, tenant_id, name, type (triage|support|payment|sales|onboarding|custom), status (draft|active|disabled), tone,
response_delay (instant|fixed|human_like), languages[], model, knowledge_base_ids[], tools[], fallback_agent_id,
version, updated_at`. Publishing writes an immutable `agent_versions` row (full config snapshot) and bumps `version`.
Onboarding creates one active agent per goal chosen (`POST /agents`).

### knowledge_bases / knowledge_sources / knowledge_chunks

`knowledge_bases: id, tenant_id, name, offline_safe, status`. `knowledge_sources: id, knowledge_base_id, type
(url|file|faq), name, url, status (queued|crawling|indexing|ready|failed), offline_safe`.
`knowledge_chunks: id, source_id, text, embedding (vector), metadata`. Crawls and indexing are async jobs
(`202` + job id). Onboarding sends `POST /knowledge-bases/{id}/sources/url` for the website the user typed.

## Integrations

### channel_connections

`id, tenant_id, type (web|mobile|whatsapp|telegram|messenger|instagram|sms|email), name, status
(connecting|active|error|disconnected|pending_approval), default_agent_id, credentials_encrypted, last_event_at,
last_error, created_at`. Never return credentials. Onboarding creates `pending` rows for the channels picked.

### webhooks / webhook_deliveries / events

`webhooks: id, tenant_id, url, events[], secret_hash, active, created_at`. `webhook_deliveries: id, webhook_id,
event_id, status, attempts, next_attempt_at, last_response`. Deliver from a queue, sign with HMAC SHA-256
(`X-Signature: t=<ts>,v1=<hex>`), retry 1m, 5m, 30m, 2h, 12h, at-least-once. `events` is the replayable log.

## Billing, settings, audit

The platform is free. Customers pay only for extras (live agents billed per hour, premium features) via `subscription_add_items` (add_on_id, quantity, unit_price, currency); `GET/POST /billing/add-ons`. Push registrations: `devices` (user_id, endpoint, keys, platform), `POST /me/devices`.

`subscriptions` (plan=free, seats_limit, messages_limit, ai_tokens_limit, renews_at), `usage_counters` (per tenant, per day:
messages, ai_tokens), `widget_settings` (tenant_id, color, greeting, position, logo_url, pre_chat_form, business_hours),
`audit_logs` (tenant_id, actor_id, action, target, ip, created_at; append-only).

## Flows the web app sends today

| Flow                         | Requests (in order)                                                                                                                                                         |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sign up                      | `POST /auth/otp/request {purpose:"register", name, tenant_name, accept_terms}` then `POST /auth/otp/verify {email, code}` (response `is_new_user:true`)                     |
| Log in                       | `POST /auth/otp/request {purpose:"login"}`, `POST /auth/otp/verify`, optional `POST /auth/mfa/verify`                                                                       |
| OAuth                        | `GET /auth/oauth/{google                                                                                                                                                    | github}/authorize?redirect_uri=`, then `POST /auth/oauth/{p}/callback {code,state,redirect_uri}` |
| Magic link                   | `POST /auth/magic-link/verify {token}`                                                                                                                                      |
| Onboarding step 1            | `PATCH /tenant {name, website}`; if website: `POST /knowledge-bases`, `POST /knowledge-bases/{id}/sources/url`                                                              |
| Onboarding step 2            | `POST /agents` once per goal                                                                                                                                                |
| Onboarding step 3            | `POST /channels` once per channel (except web)                                                                                                                              |
| Onboarding step 4            | `PUT /widget-settings {color, greeting, position}`                                                                                                                          |
| Onboarding step 5            | `GET /widget-settings/install` (returns `{public_key, detected}`), optional `POST /invitations`, then `PATCH /tenant {onboarded:true}`                                      |
| Dashboard lists              | `GET /conversations /tickets /contacts /agents /knowledge-bases /channels /webhooks /api-keys /members` (supports `?q=`), create with `POST`, remove with `DELETE /{id}`    |
| Overview, analytics, billing | `GET /analytics/overview?range=7d                                                                                                                                           | 30d`, `GET /billing`                                                                             |
| Settings                     | `GET/PATCH /me`, `GET/PATCH /tenant`, `GET /me/sessions`, `DELETE /me/sessions/{id}`, `POST /me/mfa/totp/setup`, `POST /me/mfa/totp/confirm`                                |
| Help widget                  | `POST /widget/conversations`, `POST /widget/conversations/{id}/messages`, `POST /widget/feedback`, `POST /widget/feedback/{id}/vote`, `POST /widget/updates/{id}/reactions` |

Full endpoint list and error codes: the earlier API briefs (`chat-widget-api.md`, `chat-widget-api-schemas.md`).

## Dashboard API additions

- `api_keys` stores tenant, name, public prefix, SHA-256 hash, creation, last-use and revocation timestamps. `/v1/api-keys` exposes metadata and returns the full secret only on creation.
- `accounts.password` is nullable for the Better Auth adapter. Autchat's sign-in UI remains passwordless.
- `memberships.availability` defaults to `offline` and is separate from the membership lifecycle `status`. `/v1/agents` joins active agent/admin memberships with users, open conversations, and live hours from `add_on_items`.
- AI configuration records now use the `ai-assistants` discriminator in `chat_records`. The data migration preserves existing record IDs and conversation references.
- Analytics reads `chat_records`, `chat_messages` and `chat_events`. The takeover index covers tenant, event type and record ID. First response is the median from conversation creation to the first public agent or AI message. Handoff measures recorded takeover events. The AI resolution denominator is resolved or closed conversations in the selected cohort.
- `tenants.settings.ticket` stores the HTML preference and acknowledgement template. Creating a linked ticket inserts a rendered acknowledgement in the conversation, or uses transactional email for an email contact when applicable.
- `add_on_items` represents workspace add-ons, their quantity, unit price in cents, and currency. It feeds billing and live-agent hours. Bachs payment confirmation is still required before the app can create paid entitlements through checkout.
