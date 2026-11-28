# Web integration

The marketing site (`apps/site`, port 3001) links to the dashboard at `NEXT_PUBLIC_APP_URL` (default `http://localhost:3000`). Set `NEXT_PUBLIC_API_URL=http://localhost:4000` in `apps/web/.env.local` for the dashboard. The web client adds `/v1` to API requests. Rebuild the web app after changing browser-visible configuration for a deployment.

Set `CORS_ORIGIN` on the API to the exact web origin. Use commas to allow multiple approved origins, with the primary app first. Set `APP_URL` to that primary app URL for email links. Better Auth uses `BETTER_AUTH_URL` as its external API origin. The client keeps session metadata and its bearer credential under `autchat_session` in browser local storage and sends credentials with API requests. Better Auth can also issue cookies. Use HTTPS in production and keep developer API secrets on servers only.

## Embed the widget

Open **Chat widget** on the dashboard and copy the snippet. Configure `NEXT_PUBLIC_WIDGET_CDN` to the deployed script URL when hosting your own build:

```html
<script
  src="https://cdn.autchat.com/widget.js"
  data-key="pk_live_YOUR_WORKSPACE_KEY"
  async
></script>
```

`data-key` identifies the workspace. The widget sends the public widget key and uses the visitor token returned when opening a conversation. Keep dashboard credentials separate. Publishing the script and detecting a real installation are separate deployment tasks.

## Test from a phone

1. Put the phone and development computer on the same network and use the computer's LAN IP in place of `localhost`.
2. Bind both servers to the network. On the API add the phone-visible web URL, such as `http://192.168.1.10:3000`, to `CORS_ORIGIN`. Use the matching API LAN URL in `NEXT_PUBLIC_API_URL`. Set the web address as `APP_URL` if testing magic links from the phone.
3. Add the LAN origin to the Next development origin allowlist if needed. Open the web LAN address in the phone browser. SMS, OAuth redirects, and secure-context browser features can have separate requirements. For service workers and web push on a phone, use a trusted HTTPS development origin.
