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
Without `NEXT_PUBLIC_WIX_CLIENT_ID`, the shop grid shows sample products (real names and prices from the old Wix site, placeholder photos). With it, products load live from the Wix store (supports both the old V1 and the new V3 Wix catalog).

## How the pieces fit
| File | What it does |
|---|---|
| `app/page.tsx` | Homepage markup: hero, marquee, statement, drop lookbook + countdown, shop grid, story, footer |
| `components/Motion.tsx` | All motion: Lenis smooth scroll, GSAP ScrollTrigger, self-writing titles, pinned lookbook, design panel, clocks |
| `components/Scribble.tsx`, `lib/scribble.ts` | The hand-drawn circles, underlines and arrows that draw themselves |
| `lib/products.ts` | Wix product loading, sample fallback, and the hidden notes per product |
| `app/globals.css` | Palette, three font pairings, layout |

## Still to decide or build
- Font pairing and accent colour (use the **Design ✎** button, then remove the panel and unused fonts).
- Real photos, logo, and handwriting scans for the titles.
- Product pages, cart and Wix-hosted checkout, shop page, story page.
- Email sign-up (the forms do nothing yet; they say so on submit).
- Hosting (Vercel suggested) and pointing the domain at it.
- Guesses to confirm: drop name "Domingo", drop date 17 Jan 2027, the product notes and verse references.
