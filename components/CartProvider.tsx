'use client';

/* Cart lives in Wix. Each browser gets anonymous Wix "visitor" tokens, saved in localStorage,
   so the cart survives reloads. Checkout happens on Wix's own hosted checkout page. */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createClient, OAuthStrategy, type Tokens } from '@wix/sdk';
import { currentCart } from '@wix/ecom';
import { redirects } from '@wix/redirects';
import { wixImage } from '@/lib/wix-image';
import { WIX_CLIENT_ID } from '@/lib/config';

const STORES_APP_ID = '215238eb-22a5-4c36-9e7b-e7c08025e04e';
const TOKENS_KEY = 'bb-wix-tokens';

export type CartLine = { id: string; name: string; options: string; price: string; quantity: number; image: string };
type CartState = {
  ready: boolean;
  enabled: boolean;
  lines: CartLine[];
  count: number;
  subtotal: string;
  open: boolean;
  busy: boolean;
  error: string;
  setOpen: (o: boolean) => void;
  add: (productId: string, variantId: string | undefined, quantity?: number) => Promise<void>;
  setQty: (lineId: string, quantity: number) => Promise<void>;
  remove: (lineId: string) => Promise<void>;
  checkout: () => Promise<void>;
};

const Ctx = createContext<CartState | null>(null);
export const useCart = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCart outside CartProvider');
  return c;
};

/* eslint-disable @typescript-eslint/no-explicit-any */
function toLines(cart: any): CartLine[] {
  return (cart?.lineItems ?? []).map((l: any) => ({
    id: l._id,
    name: l.productName?.translated ?? l.productName?.original ?? '',
    options: (l.descriptionLines ?? [])
      .map((d: any) => `${d.name?.translated ?? d.name?.original ?? ''}: ${d.plainText?.translated ?? d.plainText?.original ?? d.colorInfo?.translated ?? d.colorInfo?.original ?? ''}`)
      .join(' · '),
    price: l.price?.formattedConvertedAmount ?? l.price?.formattedAmount ?? '',
    quantity: l.quantity ?? 1,
    image: wixImage(l.image, 200, 250),
  }));
}

function isNoCart(err: any) {
  const code = err?.details?.applicationError?.code ?? err?.code ?? '';
  return String(code).includes('OWNED_CART_NOT_FOUND') || err?.status === 404 || err?.httpStatus === 404;
}

export default function CartProvider({ children }: { children: React.ReactNode }) {
  const clientId = WIX_CLIENT_ID;
  const enabled = Boolean(clientId);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [subtotal, setSubtotal] = useState('');
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const client = useMemo(() => {
    if (!clientId) return null;
    let tokens: Tokens | undefined;
    try { tokens = JSON.parse(localStorage.getItem(TOKENS_KEY) || 'null') ?? undefined; } catch {}
    return createClient({ modules: { currentCart, redirects }, auth: OAuthStrategy({ clientId, tokens }) });
  }, [clientId]);

  const saveTokens = useCallback(() => {
    if (!client) return;
    try { localStorage.setItem(TOKENS_KEY, JSON.stringify(client.auth.getTokens())); } catch {}
  }, [client]);

  const apply = useCallback((cart: any) => {
    setLines(toLines(cart));
    setSubtotal(cart?.subtotal?.formattedConvertedAmount ?? cart?.subtotal?.formattedAmount ?? '');
    saveTokens();
  }, [saveTokens]);

  const run = useCallback(async (fn: () => Promise<any>) => {
    setBusy(true);
    setError('');
    try { apply(await fn()); }
    catch (err) {
      if (isNoCart(err)) apply(null);
      else { console.error('[cart]', err); setError('Something went wrong with the bag. Try again.'); }
    }
    finally { setBusy(false); }
  }, [apply]);

  const loaded = useRef(false);
  useEffect(() => {
    if (!client || loaded.current) { setReady(true); return; }
    loaded.current = true;
    run(() => client.currentCart.getCurrentCart()).finally(() => setReady(true));
  }, [client, run]);

  const add = useCallback(async (productId: string, variantId?: string, quantity = 1) => {
    if (!client) return;
    await run(async () => {
      const res: any = await client.currentCart.addToCurrentCart({
        lineItems: [{
          catalogReference: { appId: STORES_APP_ID, catalogItemId: productId, ...(variantId ? { options: { variantId } } : {}) },
          quantity,
        }],
      });
      return res.cart;
    });
    setOpen(true);
  }, [client, run]);

  const setQty = useCallback(async (lineId: string, quantity: number) => {
    if (!client) return;
    if (quantity < 1) return run(async () => (await client.currentCart.removeLineItemsFromCurrentCart([lineId]) as any).cart);
    return run(async () => (await client.currentCart.updateCurrentCartLineItemQuantity([{ _id: lineId, quantity }]) as any).cart);
  }, [client, run]);

  const remove = useCallback((lineId: string) => setQty(lineId, 0), [setQty]);

  const checkout = useCallback(async () => {
    if (!client) return;
    setBusy(true);
    setError('');
    try {
      const { checkoutId } = await client.currentCart.createCheckoutFromCurrentCart({ channelType: 'WEB' as any });
      const { redirectSession } = await client.redirects.createRedirectSession({
        ecomCheckout: { checkoutId: checkoutId! },
        callbacks: { postFlowUrl: window.location.origin },
      });
      saveTokens();
      if (redirectSession?.fullUrl) window.location.href = redirectSession.fullUrl;
      else throw new Error('No checkout URL');
    } catch (err) {
      console.error('[checkout]', err);
      setError('Checkout could not open. Try again in a moment.');
      setBusy(false);
    }
  }, [client, saveTokens]);
  /* eslint-enable @typescript-eslint/no-explicit-any */

  const count = lines.reduce((n, l) => n + l.quantity, 0);
  const value: CartState = { ready, enabled, lines, count, subtotal, open, busy, error, setOpen, add, setQty, remove, checkout };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
