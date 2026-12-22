import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AddToBag from '@/components/AddToBag';
import { getProduct } from '@/lib/products';

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  return p ? { title: p.name, openGraph: { images: p.images.slice(0, 1) } } : {};
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();

  return (
    <main className="page pdp">
      <div className="pdp__gallery">
        {p.images.map((src, i) => (
          <img key={src + i} src={src} alt={i === 0 ? p.name : ''} loading={i === 0 ? 'eager' : 'lazy'} data-develop />
        ))}
      </div>
      <div className="pdp__info">
        <Link href="/shop" className="mono pdp__back">Back to the shop</Link>
        {p.tag && <p className="mono pdp__tag">{p.tag}</p>}
        <h1 className="pdp__name" data-split>{p.name}</h1>
        {p.note && <p className="hand pdp__note">{p.note}</p>}
        <AddToBag productId={p.id} basePrice={p.price} baseCompareAt={p.compareAt} options={p.options} variants={p.variants} />
        {p.description && (
          <details className="pdp__details">
            <summary className="mono">Details</summary>
            <p>{p.description}</p>
          </details>
        )}
        <details className="pdp__details">
          <summary className="mono">Shipping &amp; returns</summary>
          <p>Shipping is calculated at checkout. Questions? DM us on Instagram.</p>
        </details>
      </div>
    </main>
  );
}
