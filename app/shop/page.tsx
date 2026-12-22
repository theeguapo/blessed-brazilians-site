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
        <h1 className="display" data-split>A loja</h1>
        <p>{items.length} pieces</p>
      </div>
      {source === 'sample' && <p className="sample-note">Sample products. Live Wix products appear once the store is connected.</p>}
      <div className="grid">
        {items.map(p => <ProductCard key={p.id} p={p} />)}
      </div>
    </main>
  );
}
