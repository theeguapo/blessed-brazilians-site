'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import type { Product } from '@/lib/products';
import { sized } from '@/lib/img';
import { gsap, prefersReduced, setupGsap } from '@/lib/smooth';

/* Products, straight after the opening: prints pegged on a line, still under the safelight.
   Each one is a small pendulum. Scrolling drags the line, so they swing; hovering turns on the white light. */
export default function DryingLine({ items }: { items: Product[] }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current!;
    if (prefersReduced()) return;
    setupGsap();
    const track = root.querySelector<HTMLElement>('.dry__track')!;
    const view = root.querySelector<HTMLElement>('.dry__view')!;
    const wire = root.querySelector<SVGPathElement>('.dry__wire path')!;
    const els = Array.from(root.querySelectorAll<HTMLElement>('.print'));
    const wide = matchMedia('(min-width: 769px)').matches;
    const pend = els.map((el, i) => ({ el, a: 0, v: 0, k: 24 + (i * 7) % 9, x: 0, w: 0, over: false }));
    let vw = innerWidth, x = 0, prev = 0, vel = 0, pvel = 0, on = false, twang = 0, tv = 0;
    let lit: Element | null = null;

    const measure = () => { vw = view.clientWidth; pend.forEach(p => { p.x = p.el.offsetLeft; p.w = p.el.offsetWidth; }); };
    measure();
    const sag = () => Math.min(70, vw * 0.06);

    const ctx = gsap.context(() => {
      if (wide) {
        const state = { x: 0 };
        const dist = () => Math.max(0, track.scrollWidth - vw);
        gsap.to(state, {
          x: () => dist(), ease: 'none', onUpdate: () => { x = state.x; },
          scrollTrigger: { trigger: view, start: 'top top', end: () => `+=${dist() * 0.9}`, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1, onRefresh: measure, refreshPriority: 2 },
        });
      }
      gsap.from(root.querySelectorAll('.print__in'), { yPercent: -130, duration: 1.4, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: root, start: 'top 70%', once: true, onEnter: () => pend.forEach((p, i) => { p.v += i % 2 ? 1.6 : -1.6; }) } });
    }, root);

    const tick = (time: number, delta: number) => {
      if (!on) return;
      const dt = Math.min(delta, 33) / 1000;
      if (!wide) x = view.scrollLeft;
      vel = (x - prev) / Math.max(dt, 0.001); prev = x;
      const acc = gsap.utils.clamp(-9000, 9000, (vel - pvel) / Math.max(dt, 0.001)); pvel = vel;
      tv += (-twang * 90 - tv * 5) * dt; twang += tv * dt;
      const S = sag() + twang;
      let best = 1e9, mid: Element | null = null;
      pend.forEach((p, i) => {
        const c = p.x + p.w / 2 - x, u = gsap.utils.clamp(-0.3, 1.3, c / vw);
        const y = 4 * S * u * (1 - u);
        const slope = Math.atan((4 * S * (1 - 2 * u)) / vw) * 57.3;
        const air = Math.sin(time * 0.9 + i * 1.7) * 0.9;
        p.v += (-(p.a - slope * 0.4 - air) * p.k - p.v * 1.9 + acc * 0.022 * (0.8 + (i % 3) * 0.15)) * dt;
        p.a = gsap.utils.clamp(-28, 28, p.a + p.v * dt);
        p.el.style.transform = `perspective(1100px) translate3d(0, ${y.toFixed(2)}px, 0) rotate(${p.a.toFixed(3)}deg) rotateY(${gsap.utils.clamp(-22, 22, p.v * 0.16 + p.a * 0.5).toFixed(2)}deg)`;
        const d = Math.abs(c - vw / 2);
        if (d < best) { best = d; mid = p.el; }
      });
      if (wide) track.style.transform = `translate3d(${-x}px, 0, 0)`;
      wire.setAttribute('d', `M0 0 Q ${vw / 2} ${S * 2} ${vw} 0`);
      // No hover on phones: whatever hangs in the middle gets the white light
      if (!wide && mid !== lit) { lit?.classList.remove('is-lit'); lit = mid; (lit as Element | null)?.classList.add('is-lit'); }
    };
    gsap.ticker.add(tick);
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; prev = wide ? x : view.scrollLeft; }, { rootMargin: '20%' });
    io.observe(root);
    // Brush a print and it swings
    const brush = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const p = pend.find(q => q.el.contains(e.target as Node));
      if (p) p.v += gsap.utils.clamp(-14, 14, e.movementX * 0.55);
    };
    const enter = (e: PointerEvent) => { if ((e.target as HTMLElement).closest('.print')) tv += 40; };
    view.addEventListener('pointermove', brush, { passive: true });
    view.addEventListener('pointerover', enter, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      view.removeEventListener('pointermove', brush);
      view.removeEventListener('pointerover', enter);
      window.removeEventListener('resize', measure);
      ctx.revert();
      track.style.transform = '';
      els.forEach(el => { el.style.transform = ''; });
    };
  }, []);

  return (
    <section className="dry" ref={ref} data-tone="red" aria-label="New prints">
      <div className="dry__view">
        <svg className="dry__wire" aria-hidden="true"><path d="M0 0" /></svg>
        <div className="dry__track">
          <div className="dry__intro">
            <h2 className="display">Hung to dry</h2>
            <p><span className="only-fine">Hover a print to see it in white light.</span><span className="only-touch">Swipe. The one in the middle gets the white light.</span></p>
          </div>
          {items.map(p => (
            <Link key={p.id} href={`/product/${p.slug}`} className="print"><span className="print__in">
              <span className="print__peg" aria-hidden="true" />
              <span className="print__img"><img src={sized(p.image, 640, 800)} alt="" /></span>
              <span className="print__cap"><b>{p.name}</b><span>{p.compareAt && <s>{p.compareAt}</s>} {p.price}</span></span>
              {p.note && <span className="print__note hand" aria-hidden="true">{p.note}</span>}
            </span></Link>
          ))}
          <Link href="/shop" className="dry__all display">All pieces</Link>
        </div>
      </div>
    </section>
  );
}
