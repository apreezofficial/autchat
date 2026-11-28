# Autchat

Autchat is a live chat platform that helps businesses support customers through their websites and apps. Visitors can get quick answers from AI agents and, when needed, continue the conversation with a human support agent.

The platform is designed to include an embeddable chat widget, a dashboard for managing conversations, and tools for support teams such as tickets and analytics. It is also planned to connect with messaging channels like WhatsApp and email.

This repository is the Autchat monorepo, managed with npm workspaces. It currently contains the API and web app:

| App | Path | Stack | Dev URL |
|---|---|---|---|
| API | `apps/api` | Fastify + TypeScript | http://localhost:4000 |
| Web | `apps/web` | Next.js + TypeScript | http://localhost:3000 |

## Getting started

```bash
cp .env.example .env
npm install
npm run dev        # API and web together
```

Other scripts: `npm run dev:api`, `npm run dev:web`, `npm run build`, `npm run typecheck`.

API health check: `GET /health`.
