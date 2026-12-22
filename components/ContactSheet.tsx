'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import Scribble from './Scribble';
import { gsap, prefersReduced, setupGsap } from '@/lib/smooth';

export type Frame = { id: string; img: string; name: string; meta?: string; href?: string; pick?: boolean };

const chunk = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

function Strips({ frames, copy }: { frames: Frame[]; copy?: boolean }) {
  return (
    <div className="strips">
      {chunk(frames, 3).map((row, r) => (
        <div className="strip" key={r}>
          {row.map((f, i) => {
            const n = r * 3 + i + 1;
            const inner = (
              <>
                <span className="neg__edge">{n}</span>
                <span className="neg__img"><img src={f.img} alt={copy ? '' : f.name} loading="lazy" /></span>
              </>
            );
            return (
              <div className="neg" key={f.id} data-n={r * 3 + i}>
                {copy || !f.href ? <span className="neg__in">{inner}</span> : <Link className="neg__in" href={f.href}>{inner}</Link>}
                {f.pick && !copy && <Scribble shape="ellipse" seed={31 + n} w={120} h={150} stretch className="neg__pick" />}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/* Negatives on a light table. The loupe turns whatever is under it back into the real picture, in colour.
   It follows the mouse; on phones it travels across the sheet as you scroll, or goes where you touch. */
export default function ContactSheet({ frames }: { frames: Frame[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current!;
    if (prefersReduced()) return;
    setupGsap();
    const neg = root.querySelector<HTMLElement>('.sheet__neg')!;
    const loupe = root.querySelector<HTMLElement>('.loupe')!;
    const inner = root.querySelector<HTMLElement>('.loupe__in')!;
    const label = root.querySelector<HTMLElement>('.loupe__label')!;
    const cells = Array.from(neg.querySelectorAll<HTMLElement>('.neg'));
    const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
    let W = 0, H = 0, R = 0, on = false, touched = -1e9, shown = -1;
    const Z = mouse ? 1.6 : 1.75;
    const P = { x: 0, y: 0, tx: 0, ty: 0, s: 0 };
    const measure = () => {
      W = neg.offsetWidth; H = neg.offsetHeight; R = loupe.offsetWidth / 2;
      inner.style.width = `${W}px`;
      if (!P.x) { P.x = P.tx = W * 0.62; P.y = P.ty = Math.min(H * 0.3, 360); }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(neg);

    const ctx = gsap.context(() => {
      // Strips are laid down on the table from alternating sides, in the sheet and in the loupe together
      const a = neg.querySelectorAll('.strip'), b = inner.querySelectorAll('.strip');
      a.forEach((el, i) => gsap.from([el, b[i]], {
        x: (i % 2 ? 1 : -1) * innerWidth * 0.5, rotate: i % 2 ? 2.5 : -2.5, duration: 1.5, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 96%', once: true },
      }));
      cells.forEach(c => {
        const p = c.querySelectorAll('.neg__pick path');
        if (p.length) gsap.to(p, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut', delay: 0.7, scrollTrigger: { trigger: c, start: 'top 80%', once: true } });
      });
    }, root);

    const at = (e: PointerEvent) => {
      const r = neg.getBoundingClientRect();
      P.tx = e.clientX - r.left; P.ty = e.clientY - r.top;
      touched = performance.now();
    };
    const tick = (time: number) => {
      if (!on) return;
      if (!mouse && performance.now() - touched > 1600) {
        const r = neg.getBoundingClientRect();
        P.ty = gsap.utils.clamp(R * 0.6, H - R * 0.6, innerHeight * 0.5 - r.top);
        P.tx = W / 2 + Math.sin(P.ty / 150 + time * 0.25) * W * 0.22;
      }
      const k = mouse ? 0.16 : 0.09;
      const vx = (P.tx - P.x) * k, vy = (P.ty - P.y) * k;
      P.x += vx; P.y += vy;
      P.s += (Math.min(Math.hypot(vx, vy) * 0.004, 0.09) - P.s) * 0.12;
      loupe.style.transform = `translate3d(${P.x - R}px, ${P.y - R}px, 0) scale(${1 + P.s})`;
      inner.style.transform = `translate3d(${R - P.x * Z}px, ${R - P.y * Z}px, 0) scale(${Z})`;
      const r = neg.getBoundingClientRect();
      const i = cells.findIndex(c => { const b = c.getBoundingClientRect(); return P.x + r.left >= b.left && P.x + r.left < b.right && P.y + r.top >= b.top && P.y + r.top < b.bottom; });
      if (i !== shown && i >= 0) {
        shown = i;
        const f = frames[Number(cells[i].dataset.n)];
        label.innerHTML = '';
        const b = document.createElement('b'); b.textContent = f.name;
        label.append(b);
        if (f.meta) { const s = document.createElement('span'); s.textContent = f.meta; label.append(s); }
      }
    };
    gsap.ticker.add(tick);
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; });
    io.observe(neg);
    neg.addEventListener('pointermove', at, { passive: true });
    neg.addEventListener('pointerdown', at, { passive: true });
    root.classList.add('is-live');
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect(); ro.disconnect();
      neg.removeEventListener('pointermove', at);
      neg.removeEventListener('pointerdown', at);
      root.classList.remove('is-live');
      ctx.revert();
    };
  }, [frames]);

  return (
    <div className="sheet" ref={ref}>
      <div className="sheet__neg"><Strips frames={frames} /></div>
      <div className="loupe" aria-hidden="true">
        <div className="loupe__lens"><div className="loupe__in"><Strips frames={frames} copy /></div></div>
        <div className="loupe__label" />
      </div>
    </div>
  );
}
