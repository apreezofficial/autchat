# Repository guidance

## Project layout

- `apps/api`: Fastify API, TypeScript, database and authentication code.
- `apps/web`: Next.js application served on port 3000.
- `apps/site`: Next.js marketing site served on port 3001. Read `apps/site/AGENTS.md` before changing this app; it contains generated Next.js-specific guidance.
- `packages/ui` and `packages/types`: shared workspace packages.

## Package manager and commands

- Use pnpm for all workspace dependency operations. The required version is declared in the root `package.json` `packageManager` field; do not substitute npm or yarn.
- Install dependencies from the repository root with `pnpm install`.
- Start apps with `pnpm dev`, or use `pnpm dev:api`, `pnpm dev:web`, and `pnpm dev:site` to target one app.
- Root scripts include `pnpm build`, `pnpm lint`, and `pnpm typecheck`. Run the relevant command when asked to verify a change.
- Always generate database migrations with an explicit name: `pnpm --filter @autchat/api exec drizzle-kit generate --name <descriptive_name>`. Never commit auto-generated random migration names.
- Environment variable examples are in `.env.example`. Do not commit real credentials or secrets.

## Change guidelines

- Follow the existing conventions and nearby code in the app or package being changed.
- Keep shared behavior in the appropriate `packages/*` workspace package instead of duplicating it across apps.
- Avoid editing generated output, lockfiles, or unrelated files unless the change requires it.
- When changing configuration or scripts, keep the root workspace setup and `pnpm-workspace.yaml` in sync.
