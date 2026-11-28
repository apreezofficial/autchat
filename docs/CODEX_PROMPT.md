# Prompt for Codex

Copy everything below the line into Codex.

---

You are working in the `autchat` monorepo (pnpm + turbo) on branch `ap_dev`. The web app (`apps/web`, Next.js 16) is owned by Claude:
**do not edit anything under `apps/web`** (the marketing pages, pricing, onboarding, dashboard and PWA were redone and are final for now).

## Your job: the backend in `apps/api` (Fastify, TypeScript)

Today it only has `GET /health`. Build it from these docs, in order:

1. `docs/data-models.md` is the source of truth for tables and the flows the web app already sends. `apps/web/lib/models.ts` has the
   exact response shapes; match them. `apps/web/lib/fixtures.ts` shows sample payloads. Open `/dev/api-log` in the web app to see
   every request the UI makes.
2. Auth: passwordless OTP and magic link, Google and GitHub OAuth, optional MFA, sessions. Tenants and users first.
3. Core: conversations, messages, contacts, tickets, agents, knowledge base, channels, webhooks (HMAC `X-Signature`, retries).
4. Billing: the platform is **free**. Customers only pay for extras: live agents (human agents billed per hour) and premium features
   (`/billing`, `/billing/add-ons`). AI agents and seats are unlimited and free. Prices live in `apps/web/lib/pricing.ts` (placeholders).
5. Push: `POST /me/devices` stores web push subscriptions; send notifications for new messages and handoff requests.

Rules: validate every body with a schema, return the error envelope in `models.ts`, never expose secrets to the client, write tests
for auth and webhooks, commit small and push to `ap_dev`. Do not touch `apps/web`.
