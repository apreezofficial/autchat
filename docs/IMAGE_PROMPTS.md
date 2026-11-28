# Image prompts for Codex (autchat marketing site)

Give the **Master prompt** to Codex once, then give it the **Asset list**. Codex should generate every image and save it at the exact path shown. The site already references these paths and shows a gradient placeholder until the files exist, so nothing else needs to change in code.

All paths are relative to `apps/web/public/`.

---

## Master prompt (paste this first)

> You are generating image assets for "autchat", a customer chat and AI support platform with a dark, premium, modern look. Create every image below in ONE consistent visual style, so they read as a single set.
>
> **Style**
> - Polished 3D render look: soft rounded-square glass and matte-black tiles, subtle frosted translucency, gentle depth of field.
> - Scene lives on a very dark background (near-black with a faint deep-violet tint, hex #0b0b0f to #14102b) with soft concentric glowing rounded squares radiating behind the hero object, like a halo.
> - Lighting: cool rim light from the upper left, soft bounce from below, faint inner glow.
> - Palette: electric blue #1e56ff, violet #8a6bff, soft lavender #c9d6ff, a tiny hint of aqua #89f4d8, graphite #1b1e24, pure white highlights. No other saturated colours.
> - Camera: slight isometric three-quarter view from above, object centred, generous empty margin on all sides (about 12 percent) so the edges can be cropped or faded.
> - Mood: calm, trustworthy, high-end product marketing. Clean. Uncluttered.
>
> **Hard rules**
> - NO text, letters, numbers or logos anywhere in any image.
> - NO real brand marks or trademarks (do not draw the WhatsApp, Telegram, Instagram, Messenger, Google, Apple or any other company logo). Use generic icons only (speech bubble, paper plane, envelope, phone, shield, sparkle).
> - NO people or faces, NO hands, NO watermarks.
> - Edges of the image must fade to the dark background colour (no hard borders), so the image blends into a dark card.
> - Keep a matching camera angle, lighting and tile style across all assets.
>
> **Output**
> - PNG, sRGB. Save each file at the exact path in the asset list. Create folders if missing.
> - After generating, list the files you wrote with their pixel sizes.

---

## Asset list

### A. Navbar promo cards (shown at the right of each mega menu)
Size: **1200 x 900 px**, PNG, dark background baked in, object centred.

| File | Scene |
|---|---|
| `images/nav/promo-products.png` | A glass rounded-square tile floating at the centre with a bright white speech-bubble icon and a small four-point sparkle beside it. Three concentric glowing rounded squares behind it. A small white arrow cursor overlapping the lower right corner of the tile. |
| `images/nav/promo-solutions.png` | An isometric cluster of four smaller glass tiles around one larger tile: icons of a speech bubble, paper plane, envelope and phone (generic, no brand logos), connected by thin glowing blue lines. Concentric glow behind. |
| `images/nav/promo-developers.png` | A glass tile showing the symbol `</>` made from glowing strokes (symbols only, no letters), with small floating nodes connected by thin lines to suggest webhooks and an API. Concentric glow behind. |
| `images/nav/promo-resources.png` | A neat floating stack of three rounded cards of different sizes with a small lightbulb icon and an open-book icon on them. Concentric glow behind. |

### B. Page header images (used at the top of the marketing pages)
Size: **1920 x 680 px**, PNG, wide banner. Keep the main subject right of centre so a heading can sit on the left. Dark background, soft concentric glow.

| File | Scene |
|---|---|
| `images/pages/products.png` | Large glass chat window tile with abstract message bubbles and a sparkle, surrounded by smaller tiles. |
| `images/pages/solutions.png` | A row of floating glass tiles with generic icons: shopping bag, credit card, headset, graduation cap, heart, airplane. |
| `images/pages/developers.png` | A floating glass terminal-style panel (no readable text, only abstract glowing lines of code-like strokes) with connecting nodes. |
| `images/pages/resources.png` | Floating cards, an open book and a lightbulb, arranged like a knowledge hub. |
| `images/pages/company.png` | An abstract skyline of glass tiles of different heights forming a small building cluster, with a soft glow. |

### C. Optional extras (only if time allows)
| File | Size | Scene |
|---|---|---|
| `images/og-default.png` | 1200 x 630 | Centred glass speech-bubble tile with sparkle on the dark halo background. Used for link previews. |
| `images/empty-inbox.png` | 800 x 600 | A calm glass inbox tray with a tiny sparkle, for empty states in the app. |

---

## After Codex finishes

1. Confirm the files exist at the paths above.
2. Tell Claude. The pages and navbar already point at these paths, so they will pick the images up immediately (hard refresh the browser).
