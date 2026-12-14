# Blessed Brazilians: homepage prototype (Piet / "Escrito" direction)

_Built Dec 14, 2026. Homepage only. Every photo is a grey **PLACEHOLDER** that says which shot goes there._

## How to open it
1. Download the whole `site-prototype` folder (keep `img/` and `vendor/` next to `index.html`).
2. Double-click `index.html`. It opens in Chrome or Safari. No install, no internet needed except for the Google Fonts.
3. Better (smoother): in that folder run `python3 -m http.server` and open http://localhost:8000.
4. Click **Design ✎** (bottom left) to switch fonts and accent colour live. Or use links like `index.html?fonts=2&accent=red`.

## What's on the page (top to bottom)
| Section | Motion |
|---|---|
| Loader | "BB" with a hand-drawn circle drawing itself, counter 000 → 100, slides up |
| Hero "Capítulo 01 / domingo." | Title **writes itself** left to right, underline draws, photo zooms in; on scroll the photo frames inward and the title lifts away |
| Marquee | Speeds up and reverses with your scroll |
| "It started as a youth group…" | Words light up as you scroll, a marker circle draws around "youth group", an arrow draws to a handwritten note |
| Drop "Domingo" | Pinned **horizontal lookbook** (5 looks) on desktop, swipe row on phones; live countdown; "get in one hour early" email field |
| Shop "A loja" | 8 real products from the current site. Hover (tap on phone) swaps to the on-model photo and writes a **hidden note** with a verse ref, plus a scribbled circle |
| Archive / story | Polaroids drift at different speeds |
| Footer | Giant wordmark rises in, newsletter, links, a hidden "Jo 15:5" on hover |

Header has live **Queens and São Paulo clocks**. Smooth scroll is Lenis, animations are GSAP ScrollTrigger (both included in `vendor/`, free to use). "Reduce motion" users get a still version.

## Palette
- Paper `#F4F2EE`, ink `#0E0E0E`, grey `#6B6965`. Black and white does 95% of the work.
- Accent option A: **marker red** `#E3262D` (scribbles and notes only).
- Accent option B: **bandeira green** `#0E7A3F` (a quiet Brazil nod).
- Or none: pure black and white.

## Font pairings (all free Google Fonts)
1. **Marcador**: Permanent Marker (titles) + Space Grotesk (text). Closest to Piet's hand-drawn feel.
2. **Editorial**: Instrument Serif (titles) + IBM Plex Mono (text) + Caveat (handwritten notes). Most premium.
3. **Rua**: Anton (titles) + Inter Tight (text) + Rock Salt (notes). Loudest, most streetwear-poster.

In the final site the hand-drawn titles should be **your real handwriting** (scanned, turned into SVG) instead of a font. That's the signature.

## Guesses to confirm (marked * on the page)
- Drop name "Capítulo 01 / Domingo" and date 17 Jan 2027 7 PM ET.
- Product notes and verse refs (Sl 23, Js 24:15, Mt 6:33, Jo 15:5).
- Copy lines ("every piece funds the next trip", "Letters from Queens").
- Fixed the typo "Skate Cool Blesse" → "Blessed". Prices are copied as they are on Wix today.
- TikTok link (no account found).

## Getting this onto Wix: how it works
You can't upload a coded site into the normal Wix editor. There are three honest routes:

1. **Rebuild the design inside Wix Studio** (easiest, stays 100% Wix). Use this prototype as the blueprint. Wix Studio has its own scroll animations; the fancy bits (self-writing titles, pinned lookbook) can be added as **Custom Elements** (our code dropped into a Wix page). Needs a Premium plan + connected domain + no Wix ads. Downside: some motion will be simpler, and code inside Wix is harder to tweak.
2. **Wix Headless** (best match for this code). Wix keeps your products, orders, payments and checkout. This coded site becomes the front end, hosted on Vercel/Netlify (or Wix can host it), and talks to Wix for products and cart. You keep the Wix dashboard you know. Needs a developer-style setup (I can do it).
3. **Move the shop to Shopify** (what earlier research recommended) and run this code on top with Shopify's checkout.

My suggestion: if you want to stay on Wix, go with **option 2**. Your current dashboard and products stay as they are, and the site looks exactly like this prototype.

Sources: [Wix custom elements](https://support.wix.com/en/article/wix-editor-adding-a-custom-element-to-your-site), [Studio custom element](https://support.wix.com/en/article/studio-editor-adding-a-custom-element), [About Wix Headless](https://dev.wix.com/docs/go-headless), [Migrate a Wix site to headless](https://dev.wix.com/docs/go-headless/self-managed-headless/migrate-from-an-existing-wix-site/about-wix-site-migration-to-a-self-managed-headless-project).

## Files
- `index.html`: the page
- `style.css`: palette, fonts, layout (mobile at 768px)
- `main.js`: animations, product list, design panel, countdown
- `img/`: placeholders (swap with real photos, same file names)
- `vendor/`: GSAP 3.15, ScrollTrigger, Lenis 1.3
