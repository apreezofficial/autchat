# Deploy: Vercel (web) + Railway (API and Postgres)

Use two custom domains so cookies and OAuth behave: for example `app.example.com` (web) and
`api.example.com` (API). Replace them below.

## 1. Database and API on Railway

1. Create a Railway project. Add **PostgreSQL**. Copy its `DATABASE_URL` reference variable.
2. Add a service from the GitHub repo. Set **Root Directory** to the repository root (the monorepo root)
   and point the service at `apps/api/railway.json` as its config file.
3. The config builds with `pnpm --filter @autchat/api build`, runs `db:migrate` on every start, and uses
   `/health` as the health check.
4. Set these variables on the API service:

| Variable                                                 | Value                                                                  |
| -------------------------------------------------------- | ---------------------------------------------------------------------- |
| `NODE_ENV`                                               | `production`                                                           |
| `DATABASE_URL`                                           | Reference to the Railway Postgres `DATABASE_URL`                       |
| `BETTER_AUTH_SECRET`                                     | A random string of 32+ characters (`openssl rand -base64 48`)          |
| `BETTER_AUTH_URL`                                        | `https://api.example.com`                                              |
| `APP_URL`                                                | `https://app.example.com`                                              |
| `CORS_ORIGIN`                                            | `https://app.example.com` (comma separated for more than one)          |
| `SENDBYTE_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO`       | Your SendByte key and a verified sender, see EMAIL_DELIVERABILITY.md   |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`               | From Google Cloud (optional)                                           |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`               | From GitHub OAuth apps (optional)                                      |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Push keys, `web-push generate-vapid-keys`                              |
| `WEBHOOK_ENCRYPTION_KEY`                                 | A random 32 byte key, base64                                           |
| `GROQ_API_KEY`, `GROQ_MODEL`                             | Only if chat replies are enabled                                       |
| `BACHS_API_KEY`, `BACHS_WEBHOOK_SECRET`                  | Sandbox only today. The code accepts `sk_sandbox_` keys, not live keys |

5. Add the custom domain `api.example.com` to the API service and copy the DNS record Railway shows.
6. Check `https://api.example.com/health` returns `{"status":"ok"}`.

OAuth redirect URLs to register with each provider: `https://api.example.com/v1/auth/callback/google` and
`https://api.example.com/v1/auth/callback/github`.

## 2. Web on Vercel

1. Import the repo in Vercel. Set **Root Directory** to `apps/web`. `apps/web/vercel.json` sets the install
   and build commands for the monorepo.
2. Set these environment variables (Production and Preview):

| Variable                       | Value                         |
| ------------------------------ | ----------------------------- |
| `NEXT_PUBLIC_API_URL`          | `https://api.example.com`     |
| `NEXT_PUBLIC_SITE_URL`         | `https://app.example.com`     |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | The matching VAPID public key |
| `NEXT_PUBLIC_WIDGET_CDN`       | Where `widget.js` is hosted   |

3. Add the custom domain `app.example.com` and the DNS record Vercel shows.
4. Never put secret keys in `NEXT_PUBLIC_` variables.

## 3. After the first deploy

1. Open the site, register with a real email, and confirm the sign-in code arrives and is not in spam.
2. Add SPF, DKIM and DMARC for the sending domain (EMAIL_DELIVERABILITY.md).
3. Sign in with Google and GitHub if configured.
4. In Settings, enable notifications and send a test push.
5. Create a webhook to an HTTPS endpoint and confirm a signed delivery arrives.

## Rollbacks and safety

- Vercel keeps every deployment. Promote an earlier one to roll back the web app.
- Railway keeps deployments too. Migrations are forward only, so write each one to be backwards compatible
  with the previous release and never edit an applied migration.
- Rotate any key that was ever pasted into chat, email or a ticket.
