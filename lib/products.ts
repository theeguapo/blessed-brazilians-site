import 'server-only';
import { createClient, OAuthStrategy, media } from '@wix/sdk';
import { products, productsV3, catalogVersioning } from '@wix/stores';

export type Product = {
  id: string;
  slug: string;
  name: string;
  price: string;
  image: string;
  altImage?: string;
  note?: string;
  tag?: string;
};

/* Hidden notes ("each piece has a note"). GUESSES until Bryan confirms them.
   Keyed by product slug. Later these can live in Wix (an info section or custom field). */
const NOTES: Record<string, { note: string; tag?: string }> = {
  'blessed-varsity-jacket': { note: 'team before the jersey.', tag: 'Capítulo 01' },
  'skate-cool-blesse-oversized-hoodie': { note: 'Sl 23. walk anyway.' },
  'church-drip': { note: 'sunday best, monday too.', tag: 'Capítulo 01' },
  'polo-choice-bb': { note: 'Js 24:15. we chose.' },
  'blessed-beanie': { note: 'warm heads, warm hearts.' },
  'blessed-basic-long-sleeve-t-shirt': { note: 'the basics never left.' },
  'heavens-kingdom': { note: 'Mt 6:33.' },
  'essential-heavyweight-cotton-shorts': { note: 'corona summers.' },
};

/* Sample data: real names and prices from the current Wix site, placeholder photos.
   Used until NEXT_PUBLIC_WIX_CLIENT_ID is set, or if Wix can't be reached. */
const SAMPLE: Product[] = [
  { id: 's1', slug: 'blessed-varsity-jacket', name: 'Blessed Varsity Jacket', price: '$60.00', image: '/img/p-varsity.jpg', altImage: '/img/p-varsity-b.jpg' },
  { id: 's2', slug: 'skate-cool-blesse-oversized-hoodie', name: 'Skate Cool Blessed Oversized Hoodie', price: '$44.99', image: '/img/p-hoodie.jpg', altImage: '/img/p-hoodie-b.jpg' },
  { id: 's3', slug: 'church-drip', name: 'Church Drip', price: '$24.99', image: '/img/p-churchdrip.jpg', altImage: '/img/p-churchdrip-b.jpg' },
  { id: 's4', slug: 'polo-choice-bb', name: 'Polo Choice BB', price: '$31.99', image: '/img/p-polo.jpg', altImage: '/img/p-polo-b.jpg' },
  { id: 's5', slug: 'blessed-beanie', name: 'Blessed Beanie', price: '$25.99', image: '/img/p-beanie.jpg', altImage: '/img/p-beanie-b.jpg' },
  { id: 's6', slug: 'blessed-basic-long-sleeve-t-shirt', name: 'Blessed Basic Long Sleeve', price: '$29.99', image: '/img/p-longsleeve.jpg', altImage: '/img/p-longsleeve-b.jpg' },
  { id: 's7', slug: 'heavens-kingdom', name: 'Heavens Kingdom', price: '$24.99', image: '/img/p-heavens.jpg', altImage: '/img/p-heavens-b.jpg' },
  { id: 's8', slug: 'essential-heavyweight-cotton-shorts', name: 'Essential Heavyweight Cotton Shorts', price: '$22.22', image: '/img/p-shorts.jpg', altImage: '/img/p-shorts-b.jpg' },
];

const withNotes = (p: Product): Product => ({ ...p, ...(NOTES[p.slug] ?? {}) });

// Fix typos from the old catalog without touching Wix.
const cleanName = (n: string) => n.replace(/\bBlesse\b/g, 'Blessed').replace(/\bcool\b/g, 'Cool');

const img = (src?: string | null) => {
  if (!src) return '';
  if (src.startsWith('http')) return src;
  try { return media.getImageUrl(src).url; } catch { return ''; }
};

function wixClient(clientId: string) {
  return createClient({
    modules: { products, productsV3, catalogVersioning },
    auth: OAuthStrategy({ clientId }),
  });
}

export async function getProducts(limit = 8): Promise<{ items: Product[]; source: 'wix' | 'sample' }> {
  const clientId = process.env.NEXT_PUBLIC_WIX_CLIENT_ID;
  if (!clientId) return { items: SAMPLE.slice(0, limit).map(withNotes), source: 'sample' };

  try {
    const wix = wixClient(clientId);
    // Wix stores run on either the old (V1) or new (V3) catalog. Ask which one.
    const { catalogVersion } = await wix.catalogVersioning.getCatalogVersion();

    let items: Product[];
    if (catalogVersion === 'V3_CATALOG') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const res: any = await wix.productsV3.queryProducts({ cursorPaging: { limit } }, { fields: ['CURRENCY'] });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      items = (res.products ?? []).map((p: any) => ({
        id: p._id,
        slug: p.slug,
        name: cleanName(p.name ?? ''),
        price: p.actualPriceRange?.minValue?.formattedAmount ?? '',
        image: img(p.media?.main?.image),
        altImage: img(p.media?.itemsInfo?.items?.[1]?.image) || undefined,
      }));
    } else {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const res: any = await wix.products.queryProducts().limit(limit).find();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      items = res.items.map((p: any) => ({
        id: p._id,
        slug: p.slug,
        name: cleanName(p.name ?? ''),
        price: p.priceData?.formatted?.price ?? '',
        image: img(p.media?.mainMedia?.image?.url),
        altImage: img(p.media?.items?.[1]?.image?.url) || undefined,
      }));
    }
    return { items: items.map(withNotes), source: 'wix' };
  } catch (err) {
    console.error('[wix] falling back to sample products:', err);
    return { items: SAMPLE.slice(0, limit).map(withNotes), source: 'sample' };
  }
}
