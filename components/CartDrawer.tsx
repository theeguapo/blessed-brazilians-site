'use client';

import { useEffect } from 'react';
import { useCart } from './CartProvider';

export default function CartDrawer() {
  const { open, setOpen, lines, subtotal, busy, error, setQty, remove, checkout, enabled } = useCart();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);

  return (
    <div className={`drawer${open ? ' is-open' : ''}`} aria-hidden={!open}>
      <button className="drawer__scrim" aria-label="Close bag" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} />
      <aside className="drawer__panel" role="dialog" aria-label="Your bag" data-lenis-prevent>
        <div className="drawer__head">
          <p className="display drawer__title">Bag</p>
          <button className="mono" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>Close</button>
        </div>

        {!enabled && <p className="mono drawer__empty">Shop not connected yet.</p>}
        {enabled && lines.length === 0 && <p className="hand drawer__empty">nothing here yet.</p>}

        <ul className="drawer__lines">
          {lines.map(l => (
            <li key={l.id} className="line">
              {l.image ? <img src={l.image} alt="" /> : <span className="line__ph" />}
              <div className="line__info">
                <p>{l.name}</p>
                {l.options && <p className="mono line__opts">{l.options}</p>}
                <div className="line__qty mono">
                  <button onClick={() => setQty(l.id, l.quantity - 1)} disabled={busy} aria-label={`One less ${l.name}`} tabIndex={open ? 0 : -1}>−</button>
                  <span>{l.quantity}</span>
                  <button onClick={() => setQty(l.id, l.quantity + 1)} disabled={busy} aria-label={`One more ${l.name}`} tabIndex={open ? 0 : -1}>+</button>
                  <button className="line__remove" onClick={() => remove(l.id)} disabled={busy} tabIndex={open ? 0 : -1}>Remove</button>
                </div>
              </div>
              <p className="line__price">{l.price}</p>
            </li>
          ))}
        </ul>

        {lines.length > 0 && (
          <div className="drawer__foot">
            <p className="drawer__sub"><span className="mono">Subtotal</span><span>{subtotal}</span></p>
            <p className="mono drawer__fine">Shipping and taxes at checkout.</p>
            <button className="btn" onClick={checkout} disabled={busy} tabIndex={open ? 0 : -1}>{busy ? 'One sec…' : 'Checkout'}</button>
          </div>
        )}
        {error && <p className="drawer__error mono" role="alert">{error}</p>}
      </aside>
    </div>
  );
}
