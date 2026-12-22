# Blessed Brazilians website

The new site for Blessed Brazilians: a custom front end, with **Wix Headless** behind it. Products, orders, payments and checkout stay in Wix, and this repo is only what people see.

- `app/`, `components/`, `lib/`: the Next.js site
- `prototype/`: the original static homepage prototype (open `prototype/index.html` in a browser)
- `public/img/`: photos. Everything there now is a stand-in. Replace a file with the same name to swap a photo in.

## Run it locally
```bash
npm install
cp .env.example .env.local   # add the Wix client ID when you have it
npm run dev                  # http://localhost:3000
```
With `NEXT_PUBLIC_WIX_CLIENT_ID` set, products, cart and checkout run live on the Blessed Brazilians Wix store (V3 catalog). Without it, the site shows sample products and the bag is off.

Behind a proxy (like Claude's cloud workspace), run Node with `NODE_USE_ENV_PROXY=1` so server-side calls to Wix go through it.

## The concept: "Revelação", version 2

In Portuguese, *revelar* means both **to develop film** and **to reveal**. This version follows how a real darkroom works. You start under a red safelight, because photo paper can't see red. Halfway down the page the lamp goes out and white light comes in through a cross cut in a concrete wall. From there the page is white paper. The faith is in the light, never in slogans.

Red only ever means the safelight or the red pencil used to mark prints.

| Moment | What happens |
|---|---|
| The tray | A print lies in developer (real water simulation). Stirring brings the picture up faster. The title is the part of the paper left white. Click or tap for white light: a red pencil note shows on the border, because red pencil is invisible under red light |
| The drying line | Live products right after the opening, as prints pegged on a line. Each is a pendulum that swings as you scroll. Hover (or centre it on a phone) for white light and true colour |
| The room | *Revelar*, the youth-group story, the lamp dies, a crack of light climbs the wall and crosses it, then the film overexposes to white. Light, beams, floor reflection and the long shadow are all traced from the same sun, which follows the cursor a little |
| Domingo | The title starts as slits and settles into letters; the cover opens from a crack |
| Rolo 01 | Up to 36 live products and lookbook shots as negatives on a light table. The loupe shows them for real, in colour. Red pencil circles the first picks |
| A loja, Story | Products, then archive prints dropped on the table |
| Footer | The sun through the cross falls across the name and follows the cursor |
| Between pages | A slit of light crosses the screen, like a camera's shutter |

Visitors who ask for reduced motion, or whose browser has no WebGL, get still versions of the same scenes.

## Photo slots (`public/img/`)

Replace a file with the same name. Everything there now is a computer-made stand-in, rendered with the room shader.

| File | Where | Shape |
|---|---|---|
| `hero.jpg` | The print in the tray (shown in black and white; the title covers the bottom third) | Landscape, ~1800x1100, subject a little right of centre |
| `drop-cover.jpg` | Under "Domingo" | Landscape, ~2000x1250 |
| `look-1.jpg` ... `look-5.jpg` | Lookbook frames on the contact sheet | Portrait, ~900x1200 |
| `story-1.jpg` ... `story-3.jpg` | Archive prints | Portrait, ~700x850 |
| `room.jpg` | Still of the room for browsers without WebGL. Leave it | |

## How the pieces fit

| File | What it does |
|---|---|
| `app/page.tsx` | Homepage order and copy, lookbook names, drop date |
| `components/Tray.tsx`, `lib/gl/tray.ts` | The opening: water, developing, white light |
| `components/DryingLine.tsx` | Products on the line |
| `components/Room.tsx`, `lib/gl/room.ts` | The room: scroll timeline, and the light itself |
| `components/ContactSheet.tsx` | Negatives and loupe |
| `components/Motion.tsx` | Drop title and cover, countdown, archive prints |
| `components/MotionRoot.tsx` | Site-wide: shutter page change, header colour, footer sun, titles, photos developing |
| `lib/gl/core.ts` | WebGL helpers, and the quality drop for slow devices |
| `lib/products.ts` | Wix products, homepage picks, hidden notes |
| `components/CartProvider.tsx`, `components/CartDrawer.tsx`, `components/AddToBag.tsx` | Wix bag and checkout |

## Still to decide

- Real photos, logo.
- Guesses to confirm: drop name "Domingo", drop date 17 Jan 2027, product notes and verse references.

## Email sign-ups (Wix contacts)

The sign-up forms post to `/api/subscribe`, which creates a Wix contact and marks it subscribed to Email Marketing. It needs two server-only env vars in Vercel (never commit them):

- `WIX_API_KEY`: Wix dashboard → Settings → API Keys → Generate, with Contacts and Email Marketing / Email Subscriptions permissions.
- `WIX_SITE_ID`: the id after `/dashboard/` in your Wix dashboard URL.

Until both are set the forms say "sign-ups open soon."
