# Autchat

Autchat is a live chat platform that helps businesses support customers through their websites and apps. Visitors can get quick answers from AI agents and, when needed, continue the conversation with a human support agent.

The platform is designed to include an embeddable chat widget, a dashboard for managing conversations, and tools for support teams such as tickets and analytics. It is also planned to connect with messaging channels like WhatsApp and email.

This repository is the Autchat monorepo. It uses pnpm workspaces, with the package manager version pinned in `package.json`:

| App            | Path        | Stack                | Dev URL               |
| -------------- | ----------- | -------------------- | --------------------- |
| API            | `apps/api`  | Fastify + TypeScript | http://localhost:4000 |
| Web app        | `apps/web`  | Next.js + TypeScript | http://localhost:3000 |
| Marketing site | `apps/site` | Next.js + TypeScript | http://localhost:3001 |

## Getting started

```bash
cp .env.example .env
pnpm install
pnpm dev           # Start workspace apps with a dev script
```

Other scripts: `pnpm dev:api`, `pnpm dev:web`, `pnpm dev:site`, `pnpm build`, `pnpm lint`, and `pnpm typecheck`.

API health check: `GET /health`.
