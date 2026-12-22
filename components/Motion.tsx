'use client';

import { useEffect } from 'react';
import { gsap, SplitText, prefersReduced, setupGsap } from '@/lib/smooth';

/* Homepage motion that isn't its own scene: the drop title and cover, the countdown, the archive prints. */
export default function Motion() {
  useEffect(() => {
    const reduce = prefersReduced();
    const cd = document.querySelector<HTMLElement>('[data-drop]');
    const target = cd ? new Date(cd.dataset.drop!).getTime() : 0;
    const count = (animate: boolean) => {
      if (!cd) return;
      const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      const v: Record<string, number> = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
      for (const k in v) {
        const el = cd.querySelector<HTMLElement>(`[data-u="${k}"]`);
        const txt = String(v[k]).padStart(2, '0');
        if (el && el.textContent !== txt) {
          el.textContent = txt;
          if (animate && !reduce) gsap.fromTo(el, { scaleY: 1.5, opacity: 0.25 }, { scaleY: 1, opacity: 1, duration: 0.6, ease: 'expo.out' });
        }
      }
    };
    count(false);
    const timer = setInterval(() => count(true), 1000);
    if (reduce) return () => clearInterval(timer);

    setupGsap();
    const ctx = gsap.context(() => {
      // Letters start as slits of light and settle into type
      const split = SplitText.create('.drop__h2', { type: 'chars', charsClass: 'ch' });
      gsap.set('.drop__h2', { opacity: 1 });
      gsap.from(split.chars, {
        scaleY: 3.2, scaleX: 0.25, opacity: 0, transformOrigin: '50% 100%', stagger: 0.09, ease: 'power2.out',
        scrollTrigger: { trigger: '.drop__h2', start: 'top 100%', end: 'top 34%', scrub: 0.6 },
      });
      // The cover opens from a crack, the way the wall did
      gsap.fromTo('.drop__cover', { clipPath: 'inset(0% 49.6% 0% 49.6%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut',
        scrollTrigger: { trigger: '.drop__cover', start: 'top 88%', end: 'top 12%', scrub: 0.6 },
      });
      gsap.fromTo('.drop__cover img', { scale: 1.35, yPercent: -6 }, { scale: 1.02, yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.drop__cover', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from('.countdown__nums > span', { yPercent: 50, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.drop__info', start: 'top 82%' } });

      // Archive: prints dropped on the table
      ([['.p1', -14, -70], ['.p2', 12, -190], ['.p3', -8, -30]] as const).forEach(([s, r, y], i) => {
        gsap.from(s, { rotate: r, scale: 1.25, opacity: 0, duration: 1.1, ease: 'expo.out', delay: i * 0.16, scrollTrigger: { trigger: '.story', start: 'top 62%', once: true } });
        gsap.to(`${s} img`, { yPercent: y / 24, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    });
    return () => { clearInterval(timer); ctx.revert(); };
  }, []);
  return null;
}
