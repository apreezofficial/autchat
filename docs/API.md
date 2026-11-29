# Autchat API

The public REST base is `https://autchat.apcodesphere.xyz/v1/api`. The examples below use Fastify paths. Replace the leading `/v1` with `/v1/api` on the public frontend. For direct local API access, use `http://localhost:4000` with the paths as written. Unless marked public, routes need a Better Auth session cookie or session bearer token and use the authenticated workspace. Owner and admin operations also require active membership. Workspace API keys are read-only and authorize GET requests under conversations, tickets, and contacts in the key's workspace. Both key prefixes use the environment in which they were issued.

Errors use `{"error":{"code":"NOT_FOUND","message":"...","request_id":"req-1"}}`. Common responses are 401 for missing or revoked credentials, 403 for insufficient permission, 404 for a missing resource, 409 for conflicts, 422 for invalid input, 429 for rate limits, and 503 for unavailable integrations. List responses use `{"data":[],"next_cursor":null,"has_more":false}`.

## Identity and workspace

| Method and path                          | Input                                                                                  | Typical result                                                              |
| ---------------------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| GET `/health`, `/v1/health`              | Public                                                                                 | `{"status":"ok","uptime":10}`                                               |
| POST `/v1/auth/otp/request`              | Public, `{email,purpose,name?,tenant_name?}`                                           | `{"sent":true,"expires_in":300,"resend_in":60}`                             |
| POST `/v1/auth/otp/verify`               | Public, `{email,code}`                                                                 | `{access_token,user,expires_in,is_new_user}`                                |
| GET/POST `/v1/auth/magic-link/verify`    | Public, `token` query or `{token}`                                                     | Same as OTP verification. Email links open the web verification page first. |
| GET `/v1/auth/oauth/:provider/authorize` | Public, provider and redirect URI                                                      | Provider authorization URL or a configuration error                         |
| POST `/v1/auth/logout`                   | Session                                                                                | `{"ok":true}`                                                               |
| `/v1/auth/*`                             | Better Auth methods and input, including social redirect/callback                      | Better Auth response; see the configured plugins in the API                 |
| GET/PATCH `/v1/me`                       | PATCH accepts `{name?,locale?}`                                                        | `{id,email,name,locale,...}`                                                |
| GET `/v1/me/sessions`                    | Session                                                                                | List of `{id,device,current,last_used_at,...}`                              |
| DELETE `/v1/me/sessions/:id`             | Own session ID                                                                         | `{id}`                                                                      |
| POST `/v1/me/devices`                    | `{platform,subscription?}`                                                             | `{id,platform,created_at}`                                                  |
| DELETE `/v1/me/devices/current`          | Optional `{platform}`                                                                  | `{"ok":true}`                                                               |
| POST `/v1/push/test`                     | Session                                                                                | Test push delivery result                                                   |
| GET/PATCH `/v1/tenant`                   | PATCH accepts documented workspace settings such as `name`, `website`, and `onboarded` | `{id,name,plan,onboarded,...}`                                              |
| GET `/v1/members`                        | Session                                                                                | List of workspace members                                                   |
| PATCH/DELETE `/v1/members/:id`           | Admin; PATCH accepts `{role?,skills?}`                                                 | `{id,...}`                                                                  |
| GET/POST `/v1/invitations`               | POST is admin only, `{email,role?,message?}`                                           | List or `{id,email,status:"invited",role,...}`                              |
| DELETE `/v1/invitations/:id`             | Admin                                                                                  | `{id,status:"revoked"}`                                                     |

## Chat and dashboard

The collection routes share GET list, GET `/:id`, POST, PATCH `/:id`, and DELETE `/:id` under `/v1`. Lists accept `q`, `cursor`, and `limit`. Viewers cannot mutate resources and channel and AI assistant edits require an administrator. A create or update returns the saved record with `id` and timestamps.

| Collection        | Example POST body                                    | Other accepted input                                                                                           |
| ----------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `conversations`   | `{"contact_name":"Ada","channel":"web"}`             | Existing contact ID and initial message; PATCH status, mode, assignee, assistant, priority, tags, unread count |
| `tickets`         | `{"subject":"Billing question","priority":"normal"}` | Contact or conversation ID and description; PATCH subject, status, priority, category, assignee, tags          |
| `contacts`        | `{"name":"Ada","email":"ada@example.test"}`          | Phone, external ID, attributes, tags                                                                           |
| `ai-assistants`   | `{"name":"Billing","type":"payment"}`                | Admin writes. Set `instructions` for Groq replies, then publish.                                               |
| `knowledge-bases` | `{"name":"Help center"}`                             | Offline-safe flag                                                                                              |
| `channels`        | `{"name":"Telegram","type":"telegram"}`              | Default assistant; a saved channel alone does not provision credentials at the provider                        |

| Method and path                            | Input                                                        | Typical result                                                                                                                                                     |
| ------------------------------------------ | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| GET/POST `/v1/conversations/:id/messages`  | GET pagination or POST `{text,client_msg_id?}`               | List or message with `id`, `seq`, `text`, and `sender_type`                                                                                                        |
| POST `/v1/conversations/:id/takeover`      | `{}`                                                         | Conversation assigned to the current user                                                                                                                          |
| POST `/v1/contacts/:id/merge`              | `{source_id}`                                                | Updated contact                                                                                                                                                    |
| GET `/v1/agents`                           | Optional `q`                                                 | Live humans with skills, availability and open conversation count, plus purchased hours                                                                            |
| PATCH `/v1/agents/:id`                     | `{status?,skills?}`, status `available`, `away` or `offline` | `{id,status,skills}`                                                                                                                                               |
| POST `/v1/ai-assistants/:id/publish`       | Admin, `{}`                                                  | Active assistant and its new version                                                                                                                               |
| GET `/v1/knowledge-bases/:id/sources`      | Session                                                      | List of sources                                                                                                                                                    |
| POST `/v1/knowledge-bases/:id/sources/url` | `{url}`                                                      | 202 with a source and job ID. Crawling/indexing is still planned.                                                                                                  |
| GET/PUT `/v1/ticket-settings`              | Admin for PUT, `{html_view?,auto_reply?}`                    | `{forwarding_email:null,html_view,auto_reply,auto_reply_max}`                                                                                                      |
| GET `/v1/analytics/overview`               | `range=24h\|7d\|14d\|30d`                                    | `{range,conversations,first_response_seconds,ai_resolution_rate,handoff_rate,open_tickets,csat,by_channel,daily}`; unknown ratios, response time and CSAT are null |
| GET `/v1/billing`, `/v1/usage`             | Session                                                      | `{plan,seats_used,conversations_total,add_ons,estimated_monthly,currency,...}`                                                                                     |
| GET `/v1/billing/add-ons`                  | Session                                                      | Catalog list with price, currency and active state                                                                                                                 |
| POST `/v1/billing/add-ons`                 | Admin, `{add_on_id:"live",quantity?}`                        | Bachs sandbox `{checkout_url,checkout_id}`; 503 when unconfigured or for recurring add-ons                                                                         |
| POST `/v1/billing/bachs/webhook`           | Bachs signature over the raw payload                         | `{"ok":true}`; credits matching sandbox payments once                                                                                                              |
| DELETE `/v1/billing/add-ons/:id`           | Admin, add-on ID                                             | Updated local summary. Provider cancellation is planned.                                                                                                           |

For one release, the legacy assistant routes redirect to `/v1/ai-assistants` with a deprecation header. For the legacy collection GET, use `/v1/agents?kind=ai-assistant` since plain `GET /v1/agents` now lists humans.

## Widget and developers

| Method and path                                      | Input                                                           | Typical result                                   |
| ---------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------ |
| GET/PUT `/v1/widget-settings`                        | PUT accepts widget settings JSON                                | Saved workspace widget settings                  |
| GET `/v1/widget-settings/install`                    | Session                                                         | `{public_key,detected}`                          |
| POST `/v1/widget/conversations`                      | Widget public key, optional visitor name                        | Conversation with visitor token                  |
| POST `/v1/widget/conversations/:id/messages`         | Widget key, visitor bearer token, `{text,client_msg_id?}`       | Saved message                                    |
| POST `/v1/widget/feedback`                           | Widget key, `{title,body}`                                      | Feedback record                                  |
| POST `/v1/widget/feedback/:id/vote`                  | Widget key                                                      | Updated feedback                                 |
| POST `/v1/widget/updates/:id/reactions`              | Widget key, reaction                                            | Updated reaction                                 |
| Socket.IO `/v1/realtime`                             | Signed session or visitor credentials                           | Workspace or visitor events                      |
| GET/POST `/v1/api-keys`                              | Admin; POST `{name,mode:"test"\|"live"}`                        | Redacted list or 201 with the full `secret` once |
| DELETE `/v1/api-keys/:id`                            | Admin                                                           | `{id}`; later use returns 401                    |
| GET/POST `/v1/webhooks`                              | Admin for POST, `{url,events}`                                  | List or created webhook with signing secret once |
| GET/PATCH/DELETE `/v1/webhooks/:id`                  | Admin for mutations; PATCH editable URL, events, or active flag | Redacted webhook or deletion result              |
| GET `/v1/webhooks/:id/deliveries`                    | Session                                                         | Delivery list                                    |
| POST `/v1/webhooks/:id/deliveries/:deliveryId/retry` | Admin, `{}`                                                     | `{"ok":true}`                                    |

Planned end-to-end work includes Live and recurring Bachs payments, accepting invitations in the app, MFA enrolment and enforcement, inbound email routing, external channel provisioning, and live installation detection.
