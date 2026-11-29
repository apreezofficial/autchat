# Web integration

The marketing site (`apps/site`, port 3001) links to the dashboard at `NEXT_PUBLIC_APP_URL` (default `http://localhost:3000`). Browser REST calls use the same-origin `/v1/api` prefix. Next.js forwards those requests to the backend's `/v1` routes. Locally the backend defaults to `http://localhost:4000`, so the browser can test the proxy at `http://localhost:3000/v1/api/health`.

Set `CORS_ORIGIN` on the API to the exact web origin. Use commas to allow multiple approved origins, with the primary app first. Set `APP_URL` to that primary app URL for email links. Better Auth uses `BETTER_AUTH_URL` as its external API origin. The client keeps session metadata and its bearer credential under `autchat_session` in browser local storage and sends credentials with API requests. Better Auth can also issue cookies. Use HTTPS in production and keep developer API secrets on servers only.

## Production frontend

The production frontend is [autchat.apcodesphere.xyz](https://autchat.apcodesphere.xyz). Set:

| Variable               | Where          | Production value                                                                              |
| ---------------------- | -------------- | --------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`  | Marketing site | `https://autchat.apcodesphere.xyz`                                                            |
| `APP_URL`              | API            | `https://autchat.apcodesphere.xyz`                                                            |
| `CORS_ORIGIN`          | API            | `https://autchat.apcodesphere.xyz`, followed by any other explicitly approved browser origins |
| `AUTCHAT_API_UPSTREAM` | Web server     | Backend origin, such as `https://api.example.com`, without a path. Required for production builds |
| `NEXT_PUBLIC_API_URL`  | Web build      | Leave unset to use same-origin `/v1/api`                                                      |
| `BETTER_AUTH_URL`      | API            | The backend origin handling Better Auth callbacks                                             |

Rebuild and deploy the web app with the upstream set, then check `https://autchat.apcodesphere.xyz/v1/api/health`. Keep localhost values in local development. Register social callbacks against the API's public domain and allow the frontend as a trusted origin.

## Embed the widget

Open **Chat widget** on the dashboard and copy the snippet. The snippet requires a hosted widget build. Set `NEXT_PUBLIC_WIDGET_CDN` to the script URL for your deployment. Use the widget REST quickstart if a script has yet to be deployed.

```html
<script
  src="https://your-cdn.example/widget.js"
  data-key="pk_live_YOUR_WORKSPACE_KEY"
  async
></script>
```

`data-key` identifies the workspace. The widget sends the public widget key and uses the visitor token returned when opening a conversation. Keep dashboard credentials separate. Add each trusted embed origin to the API CORS allowlist before testing it. If the workspace has an allowed-domain list, the embed hostname must also match that list. Publishing the script and detecting a real installation are separate deployment tasks.

## Configure Groq for chat

Set `GROQ_API_KEY` in the API environment and optionally override `GROQ_MODEL` (default `llama-3.3-70b-versatile`). In **AI assistant**, enter your custom instructions and publish the assistant. Open an AI-mode widget conversation and send a test message. autchat sends recent text turns and the instructions to Groq, and stores the reply in the workspace conversation. Human-mode conversations skip automatic replies.

For the built-in help widget, set `NEXT_PUBLIC_AUTCHAT_WIDGET_KEY` to the public widget key for the intended workspace at web build time. Keep the Groq API key on the API server.

## Test from a phone

1. Put the phone and development computer on the same network and use the computer's LAN IP in place of `localhost`.
2. Bind both servers to the network. On the API add the phone-visible web URL, such as `http://192.168.1.10:3000`, to `CORS_ORIGIN`. Set the web address as `APP_URL` if testing magic links from the phone.
3. Add the LAN origin to the Next development origin allowlist if needed. Open the web LAN address in the phone browser. SMS, OAuth redirects, and secure-context browser features can have separate requirements. For service workers and web push on a phone, use a trusted HTTPS development origin.

## Test notifications and signed webhooks

- Generate a VAPID key pair with `pnpm --filter @autchat/api exec web-push generate-vapid-keys`. Set `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` on the API, and use the matching public key for `NEXT_PUBLIC_VAPID_PUBLIC_KEY` when building the web app. Never publish the private key in the frontend.
- In the deployed dashboard, enable notifications and run **Send a test** in Settings. The test calls the API and asks the browser's push provider to deliver a real notification. Confirm that it appears on the device. To test live conversation alerts, send a visitor message to the same workspace.
- In **Webhooks**, register an HTTPS endpoint you control. Keep the signing secret shown at creation. Subscribe to `message.created`, send a message, and inspect the endpoint and the delivery history. Verify the signature against the exact raw request bytes, reject stale timestamps, and deduplicate event IDs before applying changes. See [Chat API](chat-api.md). The API's webhook worker must stay running for delivery and retry.

## WhatsApp provider status

The channel record alone does not connect WhatsApp. Meta Cloud API requires a business phone-number ID, a token authorized to send messages, and a subscribed callback that verifies Meta's signatures. Wawp requires its own instance ID and access token, and its webhook API requires an eligible plan. Both need an Autchat transport and inbound adapter before a saved channel can send or receive in the inbox. Store credentials on the API side only. See [Meta WhatsApp Cloud API](https://developers.facebook.com/documentation/business-messaging/whatsapp/overview) and [Wawp webhook management](https://api.wawp.net/en/docs/v2/webhook).

## Test hourly agent payments

Set `BACHS_API_KEY` to a sandbox key, `BACHS_WEBHOOK_SECRET` to the sandbox signing secret, and `APP_URL` to the web frontend. In Bachs, subscribe an HTTPS API endpoint at `/v1/billing/bachs/webhook` to `collection.succeeded`. From Add-ons, choose the number of live-agent hours and open hosted checkout. Confirm purchased hours in Agents after the webhook arrives.

The webhook validates the raw body signature, requires the recorded amount and currency, and credits hours once per checkout. Choose USD in the sandbox checkout to match the current USD-only settlement check. The integration currently accepts sandbox keys only. Recurring add-ons, currency conversion, refunds, and live activation are separate work. A hosted checkout return does not confirm payment.

See [Bachs checkout](https://docs.bachs.io/guides/checkout/checkout-sessions) and [webhook verification](https://docs.bachs.io/guides/webhooks/overview).
