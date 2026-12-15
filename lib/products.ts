import 'server-only';
import { cache } from 'react';
import { createClient, OAuthStrategy } from '@wix/sdk';
import { productsV3 } from '@wix/stores';
import { wixImage } from './wix-image';
import { WIX_CLIENT_ID } from './config';

/* The Blessed Brazilians Wix store uses the V3 catalog (checked Dec 14, 2026). */

export type Product = {
  id: string;
  slug: string;
  name: string;
  price: string;
  /** Old price when on sale (shown crossed out). */
  compareAt?: string;
  image: string;
  altImage?: string;
  note?: string;
  tag?: string;
};

export type Choice = { id: string; name: string; inStock: boolean };
export type Option = { id: string; name: string; choices: Choice[] };
export type Variant = { id: string; choices: Record<string, string>; price: string; compareAt?: string; inStock: boolean; image?: string };
export type ProductDetail = Product & {
  images: string[];
  description: string;
  options: Option[];
  variants: Variant[];
};

/* Hidden notes, keyed by Wix product slug. GUESSES until Bryan confirms them. */
const NOTES: Record<string, { note: string; tag?: string }> = {
  'two-tone-fleeced-varsity-jacket': { note: 'team before the jersey.', tag: 'Capítulo 01' },
  'heavyweight-sunfade-oversized-hoodie': { note: 'Sl 23. walk anyway.' },
  'oversized-vertical-stripe-boxy-shirt': { note: 'sunday best, monday too.', tag: 'Capítulo 01' },
  'loose-cotton-short-sleeve-polo-shirt': { note: 'Js 24:15. we chose.' },
  'blessed-beanie': { note: 'warm heads, warm hearts.' },
  'vintage-washed-long-sleeve-t-shirt': { note: 'the basics never left.' },
  'acid-wash-oversize-t-shirt-250-gsm-1': { note: 'Mt 6:33.' },
  'essential-heavyweight-cotton-shorts': { note: 'corona summers.' },
  'heavyweight-vintage-washed-frayed-t-shirt-1': { note: 'Rm 11:5.' },
  'enzyme-washed-t-shirt': { note: 'Jo 9:25.' },
};

/* Homepage picks, in order. Everything else shows on /shop. */
const FEATURED = Object.keys(NOTES).slice(0, 8);

/* Sample data for when no client ID is set (real names/prices, placeholder photos). */
const SAMPLE: Product[] = [
  ['two-tone-fleeced-varsity-jacket', 'Blessed Varsity Jacket', '$60.00', 'p-varsity'],
  ['heavyweight-sunfade-oversized-hoodie', 'Skate Cool Blessed Oversized Hoodie', '$44.99', 'p-hoodie'],
  ['oversized-vertical-stripe-boxy-shirt', 'Church Drip', '$24.99', 'p-churchdrip'],
  ['loose-cotton-short-sleeve-polo-shirt', 'Polo Choice BB', '$31.99', 'p-polo'],
  ['blessed-beanie', 'Blessed Beanie', '$23.39', 'p-beanie'],
  ['vintage-washed-long-sleeve-t-shirt', 'Blessed Basic Long Sleeve T-Shirt', '$29.99', 'p-longsleeve'],
  ['acid-wash-oversize-t-shirt-250-gsm-1', 'Heavens Kingdom', '$24.99', 'p-heavens'],
  ['essential-heavyweight-cotton-shorts', 'Essential Heavyweight Cotton Shorts', '$22.22', 'p-shorts'],
].map(([slug, name, price, img], i) => ({ id: `s${i}`, slug, name, price, image: `/img/${img}.jpg`, altImage: `/img/${img}-b.jpg` }));

const withNotes = (p: Product): Product => ({ ...p, ...(NOTES[p.slug] ?? {}) });

// Light clean-up of names without touching Wix (typos are best fixed in the Wix dashboard).
const cleanName = (n = '') => n.replace(/\bBlesse\b/g, 'Blessed').replace(/\s{2,}/g, ' ').trim();
const stripTags = (h = '') => h.replace(/<\/(p|li|div|h\d)>/gi, '\n').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();

const clientId = () => WIX_CLIENT_ID;
const wix = cache(() => createClient({ modules: { productsV3 }, auth: OAuthStrategy({ clientId: clientId()! }) }));

/* eslint-disable @typescript-eslint/no-explicit-any */
// Returns the formatted compare-at price only when it's really higher than the price.
function onSale(actual: any, compare: any): string | undefined {
  const a = Number(actual?.amount), c = Number(compare?.amount);
  return c > a && compare?.formattedAmount ? compare.formattedAmount : undefined;
}

function toProduct(p: any): Product {
  const items = p.media?.itemsInfo?.items ?? [];
  return withNotes({
    id: p._id,
    slug: p.slug,
    name: cleanName(p.name),
    price: p.actualPriceRange?.minValue?.formattedAmount ?? '',
    compareAt: onSale(p.actualPriceRange?.minValue, p.compareAtPriceRange?.minValue),
    image: wixImage(p.media?.main?.image),
    altImage: wixImage(items[1]?.image) || undefined,
  });
}

export const getAllProducts = cache(async (): Promise<{ items: Product[]; source: 'wix' | 'sample' }> => {
  if (!clientId()) return { items: SAMPLE.map(withNotes), source: 'sample' };
  try {
    const all: Product[] = [];
    let cursor: string | undefined;
    for (let page = 0; page < 10; page++) {
      const res: any = await wix().productsV3.queryProducts(
        { cursorPaging: { limit: 100, cursor } } as any,
        { fields: ['CURRENCY', 'MEDIA_ITEMS_INFO'] },
      );
      all.push(...(res.products ?? []).filter((p: any) => p.visible !== false).map(toProduct));
      cursor = res.pagingMetadata?.cursors?.next;
      if (!cursor) break;
    }
    return { items: all, source: 'wix' };
  } catch (err) {
    console.error('[wix] falling back to sample products:', err);
    return { items: SAMPLE.map(withNotes), source: 'sample' };
  }
});

export async function getFeatured(limit = 8) {
  const { items, source } = await getAllProducts();
  const bySlug = new Map(items.map(p => [p.slug, p]));
  const picked = FEATURED.map(s => bySlug.get(s)).filter(Boolean) as Product[];
  const rest = items.filter(p => !FEATURED.includes(p.slug));
  return { items: [...picked, ...rest].slice(0, limit), source };
}

export const getProduct = cache(async (slug: string): Promise<ProductDetail | null> => {
  if (!clientId()) {
    const s = SAMPLE.find(p => p.slug === slug);
    if (!s) return null;
    return { ...withNotes(s), images: [s.image, s.altImage!].filter(Boolean), description: '', options: [], variants: [] };
  }
  try {
    const res: any = await wix().productsV3.getProductBySlug(slug, {
      fields: ['CURRENCY', 'MEDIA_ITEMS_INFO', 'PLAIN_DESCRIPTION', 'VARIANT_OPTION_CHOICE_NAMES'],
    });
    const p = res.product;
    if (!p || p.visible === false) return null;
    const options: Option[] = (p.options ?? []).map((o: any) => ({
      id: o._id,
      name: o.name,
      choices: (o.choicesSettings?.choices ?? []).filter((c: any) => c.visible !== false).map((c: any) => ({ id: c.choiceId, name: c.name, inStock: c.inStock !== false })),
    }));
    const variants: Variant[] = (p.variantsInfo?.variants ?? []).filter((v: any) => v.visible !== false).map((v: any) => ({
      id: v._id,
      choices: Object.fromEntries((v.choices ?? []).map((c: any) => [c.optionChoiceIds?.optionId, c.optionChoiceIds?.choiceId])),
      price: v.price?.actualPrice?.formattedAmount ?? '',
      compareAt: onSale(v.price?.actualPrice, v.price?.compareAtPrice),
      inStock: v.inventoryStatus?.inStock !== false,
      image: v.media?.image ? wixImage(v.media.image, 1200, 1500) : undefined,
    }));
    const images = (p.media?.itemsInfo?.items ?? []).map((m: any) => wixImage(m.image, 1200, 1500)).filter(Boolean);
    return {
      ...toProduct(p),
      images: images.length ? images : [wixImage(p.media?.main?.image, 1200, 1500)],
      description: stripTags(p.plainDescription),
      options,
      variants,
    };
  } catch (err) {
    console.error('[wix] product lookup failed:', slug, err);
    return null;
  }
});
/* eslint-enable @typescript-eslint/no-explicit-any */
