# Image brief for Codex (autchat marketing site) · v2

This replaces the earlier brief. The site now uses a Framer-style palette: near-black with five colors. Every image must follow it, and **none of them may look generic**.

Give Codex this whole file. It must save each image at the exact path shown. The site already points at these paths and shows a placeholder until the files exist.

All paths are relative to `apps/web/public/`.

---

## 1. The palette (the only colors allowed)

| Name   | Hex       | Use                                                                                        |
| ------ | --------- | ------------------------------------------------------------------------------------------ |
| Black  | `#141415` | Canvas background. Dark surfaces use lifts of it: `#1f1f21`, `#262629`, borders `#34343a`. |
| Stone  | `#cbc7c5` | Neutral: secondary text, tags, dividers, the "resolved" state.                             |
| Blue   | `#1d71ea` | Primary: key buttons, links, the main accent. Lighter tint `#6ca3f1`.                      |
| Orange | `#d94821` | Emphasis: **at most one orange element per image** (a timer, a ticket tag, a warning).     |
| Lime   | `#bcc658` | Success and "live" states: AI handled, ticket created, 200 OK.                             |
| White  | `#ffffff` | Headline text on black, highlights.                                                        |

Rules: no other hues (no purple, pink, teal, neon, rainbow gradients). Tints and shades of these colors are fine. A very subtle blue glow behind the main card is the only gradient allowed.

---

## 2. The most important rule: nothing generic

These images sell a specific product. Each one must show a **concrete autchat feature with believable, specific content**, like the grid of real site screenshots in the Framer reference. The viewer should learn something from the picture.

**Do NOT produce:**

- Glossy 3D orbs, glass tiles, blobs, floating spheres, abstract "AI" swirls or neon gradients.
- Stock-style scenes: handshakes, headsets, laptops with glowing screens, robots, brains, circuit boards, lightbulbs, rockets, globes with network lines.
- People, faces or hands. No photos.
- Real company logos or trademarks (no WhatsApp, Telegram, Instagram, Google, Apple or other marks). Channels appear as **plain text chips** such as `WhatsApp` or `Telegram`.
- Lorem ipsum, placeholder boxes, or gibberish text. Every word must be real and taken from this brief.
- Repeated identical composition across images. Each image gets its own layout.

**Do produce:** crisp, flat, editorial product UI fragments (cards, chat bubbles, tickets, code panels) arranged like a designed collage, cropped off the canvas edges so they feel like part of a larger product. Think "magazine screenshot", not "illustration".

---

## 3. How to make them (important)

Text and UI must be sharp and the palette exact, so **do not rely on a diffusion image model for the UI**.

1. Build each image as an **HTML + CSS (or SVG) scene** and render it to PNG with headless Chromium (Playwright or Puppeteer) at the exact pixel size, with `deviceScaleFactor: 2` then export at the stated size (or export at 2x if the size is stated as "2x").
2. Font: **Archivo** (Google Fonts), weights 400, 500, 600, 700. Fallback Helvetica Neue.
3. Style of the UI fragments: radius 16 to 20px, 1px borders `#34343a`, soft shadow `0 20px 50px rgba(0,0,0,.45)`, surfaces `#1f1f21` / `#262629`, text white with stone for secondary. Faint grid background (1px lines at 4 percent white, 34px cells) like the website hero.
4. Layout: one dominant element, two or three supporting fragments, generous negative space, content bleeding off at least two edges. Keep the focal content inside the central 70 percent so it survives cropping.
5. An image model may be used only for a subtle non-text texture if absolutely needed. Never for text, logos or UI.
6. Keep the source files: save each scene's HTML at `images/_src/<name>.html` so we can edit and re-render later.

---

## 4. Asset list

### A. Navbar promo cards

Size **1200 x 900 px**, PNG, black background `#141415`, shown inside a dark card at the right of each mega menu.

**`images/nav/promo-products.png`: an AI agent being configured, and answering**

- Left, large card titled **Payment Support** with a blue chip `AI agent`. Rows: `Tone` → `Empathetic`; `Response time` → `Human-like`; `Knowledge` → `Billing docs`; `Tools` → three chips `Create ticket` (ticked), `Look up order` (ticked), `Send email` (unticked). A small blue toggle shown on.
- Right, overlapping the card, a chat card: customer bubble (stone) `Where is my refund?`; reply bubble (blue) `I’m sorry for the trouble. I found your order #8812. It was paid on 24 November and the refund is on its way.` Under it, small stone text `replied in 1.5s`, with that `1.5s` in an **orange** pill (the one orange element). A lime check with `Order found`.

**`images/nav/promo-solutions.png`: one platform, many industries**

- Three conversation cards stacked with slight offsets, cropped on the right edge.
  1. Label `Fintech`, message `My transfer is stuck`, stone chip `Telegram`, lime dot and `Resolved by AI`.
  2. Label `E-commerce`, message `Where is my parcel?`, stone chip `WhatsApp`, **orange** tag `Ticket #1043 created`.
  3. Label `SaaS`, message `Found a bug in export`, stone chip `Web chat`, blue text `Handed to Mia`.

**`images/nav/promo-developers.png`: webhooks and the API**

- A dark code panel (monospace) showing:
  ```
  POST /v1/webhooks
  {
    "type": "ticket.created",
    "channel": "telegram",
    "data": { "ticket": {
      "id": "tkt_9",
      "subject": "Refund request",
      "priority": "high" } }
  }
  ```
  Syntax colors only from the palette: keys in blue, strings in lime, punctuation in stone.
- Next to it a small header chip `X-Signature: t=1732701600,v1=9f2c…`, a lime pill `200 OK`, and a mini delivery log with three rows: `ticket.created · 200 · 142ms`, `message.created · 200 · 98ms`, and one **orange** row `ticket.updated · retrying · attempt 2`.

**`images/nav/promo-resources.png`: guides, templates, proof**

- Three document cards fanned slightly:
  - `Guide`: title `Connect Telegram in 10 minutes` with a three-step list (`1 Create a bot`, `2 Paste the token`, `3 Send a test message`).
  - `Template`: title `Refund agent prompt` with a code-style snippet `You are Payment Support. Be empathetic. Never share full card numbers.`
  - `Case study`: huge **lime** number `71%` and the caption `of chats resolved by AI`, with a tiny bar chart in blue and stone. (Lime is allowed here as the hero number; keep orange off this image or limit it to a small tag.)

### B. Page header banners

Size **1920 x 680 px**, PNG, black background. Main subject right of centre so a heading can sit on the left. Each has a distinct layout.

| File                          | Composition                                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `images/pages/products.png`   | A cropped, oversized slice of the **inbox**: left a list of three conversations (`Sarah K`, `James L`, `Amir Hassan`) with text chips `Web chat`, `WhatsApp`, `Telegram`; right a thread with a blue button `AI is handling · Take over`, a lime `AI agent` tag on one message and one **orange** `Waiting 4m` tag. Bleeds off the right and bottom edges.                                                     |
| `images/pages/solutions.png`  | A horizontal row of five scenario cards, the outer two cropped by the canvas: `Fintech: Failed payments, handled`, `E-commerce: Order status in seconds`, `SaaS: Bugs triaged into tickets`, `Education: Parent questions, any hour`, `Travel: Booking changes on WhatsApp`. Each card has a small metric line, for example `First reply in 8s`. One card (the middle) is slightly larger with a blue outline. |
| `images/pages/developers.png` | Split layout: left an API reference list in monospace (`GET /v1/conversations`, `POST /v1/conversations/{id}/messages`, `POST /v1/tools`, `POST /v1/webhooks`) with one row highlighted in blue; right a code panel with a `curl` request and a response with `"status": "ok"`, plus the lime `200 OK` pill.                                                                                                   |
| `images/pages/resources.png`  | A 3 x 2 grid of typographic tiles: `Blog`, `Guides`, `Templates`, `Case studies`, `Help center`, `Community`. Each tile has a different simple geometric mark (circle, square, quarter-circle, stripe set, dot grid, bracket) in one palette color. Tiles in black and `#1f1f21` with stone text; one tile filled blue.                                                                                        |
| `images/pages/company.png`    | Pure typography, no UI: huge stacked words `Fast replies.` `Honest AI.` `Humans when it matters.` in white Archivo 700, with tiny accent shapes (a blue dot, a lime bar, a stone line). No people, no skyline, no places. One **orange** period at the end of the last line is the single orange element.                                                                                                      |

### C. Optional extras

| File                     | Size       | Composition                                                                                                                                                    |
| ------------------------ | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `images/og-default.png`  | 1200 x 630 | Wordmark `autchat` at top left, headline `Conversations handled by AI and your team` in white, and a cropped inbox fragment bleeding off the right.            |
| `images/empty-inbox.png` | 800 x 600  | A single calm inbox card with text `No messages yet` and `Ask a question or report a bug, and we’ll reply right here.`, plus a blue `New conversation` button. |

### D. Onboarding and dashboard illustrations (transparent PNG)

All files: **transparent background (real alpha, no white box, no shadow plate)**, PNG, 2x resolution, saved in `apps/web/public/images/onboarding/`.
Palette only: black #141415, stone #CBC7C5, blue #1D71EA, orange #D94821, lime #BCC658 and tints. Flat, friendly vector illustration with
soft rounded shapes and thin dark outlines. No stock-photo faces, no logos, no gibberish text, no copied characters. Faces are simple
(dot eyes, small smile) and diverse in skin tone and hair.

| File                 | Size      | Composition                                                                                                                                                                                                                                 |
| -------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `invite-team.png`    | 900 x 700 | A small org tree: one person on top labelled `Your team`, three people below joined by thin lines. Left and right people are faded with the caption `Awaiting invite`; the middle person has a tiny envelope and the caption `Invite sent`. |
| `all-done.png`       | 700 x 600 | A party popper releasing confetti in blue, orange, lime and stone. Own design (not the emoji).                                                                                                                                              |
| `tour-start.png`     | 700 x 600 | A cursor arrow pointing at a floating card with a tick, small sparkles around it.                                                                                                                                                           |
| `empty-chats.png`    | 700 x 500 | A calm empty inbox tray with a single speech bubble waiting inside.                                                                                                                                                                         |
| `empty-tickets.png`  | 700 x 500 | A clipboard with a lime tick and two blank lines.                                                                                                                                                                                           |
| `empty-contacts.png` | 700 x 500 | Three overlapping round contact cards, one with a plus badge.                                                                                                                                                                               |
| `empty-agents.png`   | 700 x 500 | A friendly rounded robot head with an antenna and a speech bubble containing three dots.                                                                                                                                                    |

---

## 5. Checklist before reporting done

- [ ] Only the palette colors (and tints of them) appear. At most one orange element per image.
- [ ] No lorem ipsum, no gibberish, no logos, no people.
- [ ] Text is readable when the image is shown at 50 percent size.
- [ ] Each image looks different from the others and shows its own concrete feature.
- [ ] Files saved at the exact paths and sizes above, and sources saved in `images/_src/`.
- [ ] Reply with a list of every file written and its pixel size.

After Codex finishes, tell Claude. The pages and navbar already point at these paths, so they pick the images up after a hard refresh.
