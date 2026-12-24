# Blessed Brazilians website

The new site for Blessed Brazilians: a custom front end in the Piet / zine style, with **Wix Headless** behind it. Products, orders, payments and checkout stay in Wix, and this repo is only what people see.

- `app/`, `components/`, `lib/`: the Next.js site
- `prototype/`: the original static homepage prototype (open `prototype/index.html` in a browser)
- `public/img/`: photos. Everything there now is a grey **PLACEHOLDER** that says which shot belongs there. Replace a file with the same name to swap a photo in.

## Run it locally
```bash
npm install
cp .env.example .env.local   # add the Wix client ID when you have it
npm run dev                  # http://localhost:3000
```
With `NEXT_PUBLIC_WIX_CLIENT_ID` set, products, cart and checkout run live on the Blessed Brazilians Wix store (V3 catalog). Without it, the site shows sample products and the bag is off.

Behind a proxy (like Claude's cloud workspace), run Node with `NODE_USE_ENV_PROXY=1` so server-side calls to Wix go through it.

## The concept: "Revelação"

In Portuguese, *revelar* means both **to develop film** and **to reveal**. The whole site works like a darkroom, and the faith is in the light, never in slogans.

| Moment | What happens |
|---|---|
| Loader | Film loads, the frame counter runs 00 → 36, then a camera flash (full version once per visit) |
| Hero | The photo sits in the dark. Your cursor is a flashlight (on phones it wanders by itself). Click or tap for a flash. A hidden "Jo 1:5" only shows under the light. Scrolling floods the room with light. |
| Revelar | A dictionary entry for *re·ve·lar*, then the youth-group story lighting up word by word |
| The cross of light | Pinned. A tiny focus mark in a black viewfinder opens into a slit of light shaped like a cross (think Tadao Ando's Church of the Light), holds on "a luz entra.", then opens all the way into the drop photo and "Domingo" |
| Contact sheet | Sideways film strip with sprocket holes, 8 frames in full color. A warm light leak washes across each frame as it passes, frames tilt toward the cursor, and the strip leans with your scroll speed |
| Shop | Product photos wipe up into view with a quick flash that settles (always full color); the cursor frames each piece like a viewfinder |
| Archive | Polaroids come up out of an overexposed flash, in full color, and tilt toward the cursor |
| Footer | The wordmark sits in the dark until your light passes over it. "a luz brilha nas trevas. Jo 1:5" is hidden there |
| Everywhere | Viewfinder cursor, iris (camera aperture) transition between pages, a "36 exp" frame counter on the right edge, moving film grain |

Photos are never shown in black and white: every effect keeps their real colors.

Everything turns off for visitors who ask their device for reduced motion: they get the same page, fully lit and still.

## Photo slots (`public/img/`)

Replace a file with the same name. Keep roughly the same shape.

| File | Where | Shape |
|---|---|---|
| `hero.jpg` | Hero (dark room + flashlight) | Landscape 16:9, 3840×2160 |
| `drop-cover.jpg` | Revealed through the cross of light | Landscape 16:9, 3840×2160. Subject centered, key detail about a third of the way down |
| `look-1.jpg` … `look-8.jpg` | Contact sheet frames | Portrait 3:4, 1200×1600 |
| `story-1.jpg` … `story-3.jpg` | Archive polaroids | Portrait 4:5, 1000×1250 |

## How the pieces fit
| File | What it does |
|---|---|
| `app/page.tsx` | Homepage markup: hero, marquee, statement, drop lookbook + countdown, shop grid, story, footer |
| `components/Motion.tsx` | Homepage scenes: loader, hero flashlight + flash, cross of light, contact sheet, archive prints, countdown, design panel |
| `components/MotionRoot.tsx` | Site-wide motion: viewfinder cursor, iris page transitions, frame counter, footer flashlight, letter-by-letter titles (`data-split`), develop-from-negative photos (`data-develop`) |
| `lib/smooth.ts` | The one shared GSAP + Lenis setup |
| `components/Scribble.tsx`, `lib/scribble.ts` | The hand-drawn circles, underlines and arrows that draw themselves |
| `lib/products.ts` | Wix product loading (all, featured, by slug with sizes/colours), sample fallback, hidden notes per product |
| `app/shop/page.tsx` | All products |
| `app/product/[slug]/page.tsx`, `components/AddToBag.tsx` | Product page with gallery, size/colour picker, add to bag |
| `components/CartProvider.tsx`, `components/CartDrawer.tsx` | Wix cart (per-browser visitor session) and the slide-out bag; Checkout opens Wix's hosted checkout |
| `app/globals.css` | Palette, three font pairings, layout |

## Still to decide or build
- Font pairing and accent colour. New default is **4 · Revelação** (Archivo Condensed + Instrument Serif + JetBrains Mono, Permanent Marker for notes). Use the **Design ✎** button (`?design=1`) to compare, then remove the panel and unused fonts.
- Real photos, logo, and handwriting scans for the titles.
- Story page.
- In Wix Headless settings, add the live site's domain as an allowed redirect domain so checkout returns to it.
- Email sign-up (the forms do nothing yet; they say so on submit).
- Hosting (Vercel suggested) and pointing the domain at it.
- Guesses to confirm: drop name "Domingo", drop date 17 Jan 2027, the product notes and verse references.

## Email sign-ups (Wix contacts)

The sign-up forms post to `/api/subscribe`, which creates a Wix contact and marks it subscribed to Email Marketing. It needs two server-only env vars in Vercel (never commit them):

- `WIX_API_KEY`: Wix dashboard → Settings → API Keys → Generate, with Contacts and Email Marketing / Email Subscriptions permissions.
- `WIX_SITE_ID`: the id after `/dashboard/` in your Wix dashboard URL.

Until both are set the forms say "sign-ups open soon."

## Design panel

The font/accent panel is hidden on the live site. Open any page with `?design=1` to show it for that browser tab.
