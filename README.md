# autchat

Monorepo for the autchat platform (npm workspaces).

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
