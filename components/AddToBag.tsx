'use client';

import { useMemo, useState } from 'react';
import { useCart } from './CartProvider';
import type { Option, Variant } from '@/lib/products';

type Props = { productId: string; basePrice: string; baseCompareAt?: string; options: Option[]; variants: Variant[] };

export default function AddToBag({ productId, basePrice, baseCompareAt, options, variants }: Props) {
  const { add, busy, enabled } = useCart();
  // Preselect options that only have one choice (e.g. a single colour).
  const [picked, setPicked] = useState<Record<string, string>>(() =>
    Object.fromEntries(options.filter(o => o.choices.length === 1).map(o => [o.id, o.choices[0].id])));

  const variant = useMemo(() => {
    if (!variants.length) return undefined;
    if (options.some(o => !picked[o.id])) return undefined;
    return variants.find(v => options.every(o => v.choices[o.id] === picked[o.id]));
  }, [variants, options, picked]);

  // Is a choice available given the other picks?
  const available = (optionId: string, choiceId: string) =>
    !variants.length || variants.some(v => v.inStock && v.choices[optionId] === choiceId &&
      options.every(o => o.id === optionId || !picked[o.id] || v.choices[o.id] === picked[o.id]));

  const missing = options.find(o => !picked[o.id]);
  const soldOut = variant ? !variant.inStock : false;
  const needsVariant = variants.length > 0;
  const canAdd = enabled && !busy && !missing && !soldOut && (!needsVariant || Boolean(variant));

  return (
    <div className="atb">
      <p className="atb__price">
        {(variant ? variant.compareAt : baseCompareAt) && <s className="was">{variant ? variant.compareAt : baseCompareAt}</s>}
        {variant?.price || basePrice}
        {(variant ? variant.compareAt : baseCompareAt) && <span className="mono sale-tag">Sale</span>}
      </p>
      {options.map(o => (
        <fieldset key={o.id} className="atb__opt">
          <legend className="mono">{o.name}{picked[o.id] ? `: ${o.choices.find(c => c.id === picked[o.id])?.name}` : ''}</legend>
          <div className="atb__choices">
            {o.choices.map(c => {
              const ok = available(o.id, c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`chip${picked[o.id] === c.id ? ' on' : ''}${ok ? '' : ' out'}`}
                  aria-pressed={picked[o.id] === c.id}
                  onClick={() => setPicked(p => ({ ...p, [o.id]: c.id }))}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
      <button className="btn" disabled={!canAdd} onClick={() => add(productId, variant?.id)}>
        {!enabled ? 'Shop not connected' : busy ? 'Adding…' : soldOut ? 'Sold out' : missing ? `Pick a ${missing.name.toLowerCase()}` : 'Add to bag'}
      </button>
    </div>
  );
}
