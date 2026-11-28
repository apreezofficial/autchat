# Prompt for Codex

Copy everything below the line into Codex.

---

You are working in the `autchat` monorepo (pnpm + turbo). The branch is `ap_dev`. The web app is `apps/web` (Next.js 16, React 19,
TypeScript, plain CSS, no Tailwind in the web app). Read `apps/web/app/globals.css` for the design tokens before writing UI.

## What exists (do not rebuild)

- Marketing site: landing page, dark mega-menu navbar, mobile menu, pixel-text hero, shared buttons (`components/Buttons.tsx`),
  `components/TextAnimate.tsx` for section titles, product showcase, help widget (`components/widget`), footer, language picker.
- Auth pages (`/login`, `/register`, passwordless), onboarding wizard (`/onboarding`), dashboard shell and list pages (`/dashboard/*`).
- All API traffic goes through `apps/web/lib/api.ts`. The data models are in `apps/web/lib/models.ts`.

## Your job: marketing pages and content

Fill in the ~64 placeholder pages generated from `apps/web/lib/nav.ts` (they render `app/(site)/[section]/[slug]/page.tsx` with
"coming soon" text). Replace that generic template with real, specific page designs and copy, in this order:

1. **Pricing** (`/pricing`): three plans (Free, Growth, Enterprise) with a clear comparison table, monthly/annual toggle, FAQ.
   Use placeholder prices clearly marked in one config file so we can change them. No fake customer logos or invented statistics.
2. **Product pages** (`/products/*`): one real layout each for AI Agents, Team Inbox, Tickets, Knowledge Base, Web Widget, WhatsApp,
   Telegram, Mobile SDK, Offline Mode, Analytics. Each: headline, 3 to 4 concrete benefits, a small CSS/SVG illustration of the real
   feature (no stock imagery, no generic 3D shapes), "how it works" in 3 steps, and a CTA to `/register`.
3. **Solutions pages** (`/solutions/*`): a scenario-led layout (the customer's problem, how autchat handles it, an example conversation).
4. **Developers** (`/developers/*`): API reference overview, authentication, webhooks (with a signature-verification code sample in
   Node, Python and PHP tabs), rate limits, SDKs, changelog. Pull endpoint names from `docs/data-models.md`.
5. **Legal and company** (`/company/*`): terms, privacy, security, about, careers, contact (a working contact form that POSTs to
   `/v1/contact` through `lib/api.ts`).
6. **Status page** (`/developers/status`): list components (API, Widget, Channels, AI) with status chips and a 90-day uptime strip.
   Read from `GET /v1/public/status` through `lib/api.ts`; add sample data in `lib/fixtures.ts` for now.
7. **Utility pages**: custom `not-found.tsx` and `error.tsx`, `sitemap.ts`, `robots.ts`, per-page `generateMetadata` with titles,
   descriptions and Open Graph tags.

## Rules

- **Ownership.** Do not edit these (another developer owns them): `app/dashboard/**`, `app/onboarding/**`, `app/auth/**`,
  `components/dashboard/**`, `components/onboarding/**`, `components/showcase/**`, `components/widget/**`, `lib/api.ts`,
  `lib/fixtures.ts`, `lib/models.ts`, `lib/session.ts`. If you need a change there, leave a short note in your final message instead.
- **Shared files** (`app/globals.css`, `components/Navbar.tsx`, `components/Footer.tsx`, `lib/nav.ts`): keep edits minimal and additive.
- **Design.** Use only the theme tokens (black `#141415`, stone `#CBC7C5`, blue `#1D71EA`, orange `#D94821`, lime `#BCC658`, plus
  the derived tokens in `:root`). Use `PrimaryButton`/`SecondaryButton`. Animate section titles with `TextAnimate`. Respect
  `prefers-reduced-motion`. Everything must work from 360px wide up.
- **Copy.** Be specific to what autchat actually does (see `docs/data-models.md` and the feature lists in `lib/nav.ts`). No lorem
  ipsum, no invented customers, testimonials, awards or numbers. If you need a number, mark it as a placeholder in config.
- **Accessibility.** One `h1` per page, labelled landmarks, visible focus, 4.5:1 text contrast, keyboard-operable tabs/accordions.
- **i18n.** New UI strings go through the existing translation helper (`lib/navigation-locale.ts`) where the surrounding component does.
- **Images.** Do not generate generic AI images. Follow `docs/IMAGE_PROMPTS.md` if a real image is needed; otherwise build the
  visual in CSS/SVG.
- **Quality gate.** Before every commit run `pnpm --filter @autchat/web exec next typegen`, then `pnpm --filter @autchat/web typecheck`
  and `pnpm --filter @autchat/web build`. Both must pass.
- **Git.** Commit often, in small commits, with clear messages. Stage only files you changed (`git add <paths>`, never `git add -A`),
  because other people have uncommitted work in the same folder. Push to `ap_dev`. Do not rewrite history.

## Done when

Every route in `lib/nav.ts` renders a real page (no "coming soon"), `/pricing` and `/developers/status` work, the build passes,
and a short summary lists the files you added and anything you want the dashboard developer to change.
