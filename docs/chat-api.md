# Chat API implementation

The Fastify server exposes tenant-scoped resources under `/v1`: `conversations`, `tickets`, `contacts`, `agents`, `knowledge-bases`, `channels`, and `webhooks`. These routes use the existing session cookie. Lists accept `q`, `limit`, and an opaque `cursor` and return `{ data, next_cursor, has_more }`. The route code is in `apps/api/src/routes/chat/`; webhook route and delivery code is in `apps/api/src/routes/webhooks/` and `apps/api/src/webhooks/`.

Conversation messages are available at `GET/POST /v1/conversations/:id/messages`. A `client_msg_id` makes a send idempotent. `POST /v1/conversations/:id/takeover` assigns the conversation to the signed-in teammate. `POST /v1/contacts/:id/merge` takes `{ "source_id": "con_..." }`.

## Widget calls

The public widget sends its key in `X-Public-Key`. `POST /v1/widget/conversations` returns a `visitor_token` once. Subsequent message calls send both `X-Public-Key` and `Authorization: Bearer <visitor_token>`. Store the visitor token with the conversation on the visitor's device; it grants access to that conversation's send endpoint. Feedback and reaction calls also require the public key.

## Realtime

Realtime uses **Socket.IO** on path `/v1/realtime`. It authenticates with the same session cookie and sends an `event` object with `{ id, type, data, created_at }` to the current workspace room. A client can request up to 100 missed events with `events:catchup` and `{ after_id: "evt_..." }` (or `{ since: "2026-01-01T00:00:00.000Z" }` for the first page); the acknowledgement contains the same event shape. Use the last event's `id` to fetch the next page.

```ts
import { io } from 'socket.io-client';

const socket = io('http://localhost:4000', {
  path: '/v1/realtime',
  withCredentials: true,
});
socket.on('event', (event) => console.log(event.type, event.data));
```

## Webhooks

`POST /v1/webhooks` takes `{ "url": "https://example.com/hook", "events": ["message.created"] }` and returns the signing secret once. The secret is encrypted at rest using `WEBHOOK_ENCRYPTION_KEY`, falling back to `BETTER_AUTH_SECRET`. Set a stable value of at least 32 characters. A delivery sends the exact JSON event body with `X-Signature: t=<unix_seconds>,v1=<HMAC_SHA256_HEX>`; the HMAC input is `<unix_seconds>.<exact_body>`. The worker retries failed deliveries after 1 minute, 5 minutes, 30 minutes, 2 hours, and 12 hours. `GET /v1/webhooks/:id/deliveries` shows recent attempts.

Run `pnpm --filter @autchat/api db:migrate` after setting `DATABASE_URL`. The chat integration test runs against a migrated disposable database when both `DATABASE_URL` and `CHAT_TEST_DATABASE_URL` are set to that database.
