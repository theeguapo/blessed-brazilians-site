import type { Metadata } from 'next';
import ProductCard from '@/components/ProductCard';
import { getAllProducts } from '@/lib/products';

export const revalidate = 300;
export const metadata: Metadata = { title: 'Shop' };

export default async function Shop() {
  const { items, source } = await getAllProducts();
  return (
    <main className="page shop">
      <div className="shop__head">
        <p className="mono" data-scramble>A loja · {items.length} pieces</p>
        <h1 className="display" data-split>Shop</h1>
      </div>
      {source === 'sample' && <p className="mono sample-note">Sample products. Live Wix products appear once the store is connected.</p>}
      <div className="grid">
        {items.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}
      </div>
    </main>
  );
}
