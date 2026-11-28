# Autchat dashboard handoff

The `ap_api` branch adds tenant-scoped API keys, database-backed analytics, separate live agent and AI assistant views, ticket acknowledgements, SendByte templates, and API-connected dashboard views. Shared chat routes cover conversations, messages, contacts, tickets, knowledge source records, channels and webhooks. See [API.md](API.md), [data-models.md](data-models.md), and [WEB_INTEGRATION.md](WEB_INTEGRATION.md).

## Checks

- Migrations were applied from an empty Postgres database. The API suite covers access key secrecy and revocation, analytics, chat lifecycle, ticket templates, webhook queue/retry, and email payloads sent through a mocked transport.
- Chrome used a disposable API/database with no mail key. A development OTP registered an account, onboarding was skipped to reach the dashboard, and all 17 dashboard routes rendered without script errors. A separate magic link signed in successfully. Ports 3102/4100 were used because 3000/4000 already had running services.
- During integration, Better Auth rejected session authentication until the accounts schema declared a nullable password column. Onboarding integration tests also had to register the chat module after routes moved out of the tenant plugin.

## Remaining launch work

Bachs checkout and payment fulfilment, invitation acceptance, MFA setup and enforcement, inbound email, external channel provisioning, the actual knowledge indexing worker, and real widget installation detection require separate work. Configure SendByte verified sender DNS and test inbox delivery before going live. See [EMAIL_DELIVERABILITY.md](EMAIL_DELIVERABILITY.md).
