import Link from 'next/link';
import type { Product } from '@/lib/products';

export default function ProductCard({ p }: { p: Product }) {
  return (
    <article className="card">
      <Link href={`/product/${p.slug}`} className="card__link">
        <span className="card__media">
          {p.image && <img src={p.image} alt="" loading="lazy" data-develop />}
          {p.altImage && <img className="alt" src={p.altImage} alt="" loading="lazy" />}
          {p.note && <span className="card__note hand" aria-hidden="true">{p.note}</span>}
        </span>
        <span className="card__info"><span>{p.name}</span><span>{p.compareAt && <s className="was">{p.compareAt}</s>}{p.price}</span></span>
      </Link>
    </article>
  );
}
