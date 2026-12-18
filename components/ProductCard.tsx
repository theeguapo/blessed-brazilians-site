import Link from 'next/link';
import Scribble from './Scribble';
import type { Product } from '@/lib/products';

export default function ProductCard({ p, i }: { p: Product; i: number }) {
  return (
    <article className="card" tabIndex={0}>
      <Link href={`/product/${p.slug}`} className="card__media" aria-label={p.name} data-frame data-cursor="View">
        {p.tag && <span className="card__tag mono">{p.tag}</span>}
        {p.image && <img src={p.image} alt={p.name} loading="lazy" data-develop />}
        {p.altImage && <img className="alt" src={p.altImage} alt="" loading="lazy" />}
        <Scribble shape="ellipse" seed={20 + i} w={120} h={120} className="card__circle" />
        {p.note && <span className="card__note hand">{p.note}</span>}
      </Link>
      <div className="card__info"><span>{p.name}</span><span>{p.compareAt && <s className="was">{p.compareAt}</s>}{p.price}</span></div>
    </article>
  );
}
