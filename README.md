# Autchat

Autchat is a live chat platform that helps businesses support customers through their websites and apps. Visitors can get quick answers from AI agents and, when needed, continue the conversation with a human support agent.

The platform is designed to include an embeddable chat widget, a dashboard for managing conversations, and tools for support teams such as tickets and analytics. It is also planned to connect with messaging channels like WhatsApp and email.

This repository is the Autchat monorepo. It uses pnpm workspaces, with the package manager version pinned in `package.json`:

| App            | Path        | Stack                | Dev URL               |
| -------------- | ----------- | -------------------- | --------------------- |
| API            | `apps/api`  | Fastify + TypeScript | http://localhost:4000 |
| Web app        | `apps/web`  | Next.js + TypeScript | http://localhost:3000 |
| Marketing site | `apps/site` | Next.js + TypeScript | http://localhost:3001 |

The production frontend is [autchat.apcodesphere.xyz](https://autchat.apcodesphere.xyz).

## Getting started

```bash
corepack enable
pnpm install
# Start PostgreSQL first, then create a local database using your PostgreSQL user.
createdb autchat
cp apps/api/.env.example apps/api/.env
# In apps/api/.env use your local DATABASE_URL and set BETTER_AUTH_SECRET
# to the output of the following command:
openssl rand -hex 32
printf 'NEXT_PUBLIC_API_URL=http://localhost:4000\n' > apps/web/.env.local
pnpm --filter @autchat/api db:migrate
```

Run `pnpm dev:api` and `pnpm dev:web` in separate terminals. Visit
[the API health check](http://localhost:4000/health) and [the dashboard web app](http://localhost:3000).
For local code-based sign-in, set `NODE_ENV=development` in `apps/api/.env` and leave
`SENDBYTE_API_KEY` blank. Read sign-in codes from the API terminal. Set `APP_URL` and
`CORS_ORIGIN` to the web address if you use a different host or port.

See [API reference](docs/API.md), [web integration](docs/WEB_INTEGRATION.md), and
[email deliverability](docs/EMAIL_DELIVERABILITY.md) for deployment setup.

Other scripts: `pnpm dev:api`, `pnpm dev:web`, `pnpm dev:site`, `pnpm build`, `pnpm lint`, and `pnpm typecheck`.

API health check: `GET /health`.
