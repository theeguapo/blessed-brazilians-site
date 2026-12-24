'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { gsap, ScrollTrigger, SplitText, getLenis, prefersReduced, setupGsap, FLASHED, NORMAL } from '@/lib/smooth';

/* Site-wide motion, mounted once in the layout:
   - the viewfinder cursor (focus brackets that frame what you hover)
   - the iris (camera aperture) page transition
   - the "36 EXP" frame counter that tracks scroll
   - the flashlight on the footer wordmark (hidden verse in the dark)
   - per page: titles that rise letter by letter, photos that develop from negative, cards that rise */
export default function MotionRoot() {
  const pathname = usePathname();
  const router = useRouter();
  const irisRef = useRef<HTMLDivElement>(null);
  const navigating = useRef(false);
  const firstPage = useRef(true);

  /* Once */
  useEffect(() => {
    const html = document.documentElement;
    const reduce = prefersReduced();
    html.classList.toggle('no-motion', reduce);
    html.classList.toggle('has-motion', !reduce);
    setupGsap();
    const lenis = getLenis();
    const iris = irisRef.current;
    const cleanups: Array<() => void> = [];
    const on = (el: EventTarget | null, ev: string, fn: EventListener, opts?: AddEventListenerOptions) => {
      if (!el) return;
      el.addEventListener(ev, fn, opts);
      cleanups.push(() => el.removeEventListener(ev, fn, opts));
    };

    /* Clicks (capture phase, before Next's Link handler):
       1. on touch screens the first tap on a product card shows its hidden note
       2. same-page anchors scroll smoothly
       3. links to another page close the iris first, then navigate */
    on(document, 'click', e => {
      const me = e as MouseEvent;
      if (me.defaultPrevented || me.button !== 0 || me.metaKey || me.ctrlKey || me.shiftKey || me.altKey) return;
      const t = me.target as HTMLElement;

      const card = t.closest('.card');
      if (card && matchMedia('(hover: none)').matches && !card.classList.contains('is-open')) {
        me.preventDefault();
        document.querySelectorAll('.card.is-open').forEach(c => c.classList.remove('is-open'));
        card.classList.add('is-open');
        return;
      }

      const a = t.closest('a');
      if (!a || !a.href || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;

      if (url.pathname === location.pathname) {
        if (!lenis) return;
        const el = url.hash ? document.querySelector(url.hash) : null;
        if (url.hash && !el) return;
        me.preventDefault();
        lenis.scrollTo(el ? (el as HTMLElement) : 0, { duration: 1.5 });
        return;
      }

      if (reduce || !iris || navigating.current) return;
      me.preventDefault();
      navigating.current = true;
      lenis?.stop();
      gsap.timeline()
        .set(iris, { autoAlpha: 1, '--iris': '95vmax' })
        .to(iris, { '--iris': '0vmax', duration: 0.6, ease: 'expo.in' })
        .add(() => router.push(url.pathname + url.search + url.hash, { scroll: false }));
      // Safety net: never leave the screen shut if the route doesn't change.
      setTimeout(() => {
        if (!navigating.current) return;
        navigating.current = false;
        lenis?.start();
        gsap.to(iris, { '--iris': '95vmax', duration: 0.6, ease: 'expo.out', onComplete: () => { gsap.set(iris, { autoAlpha: 0 }); } });
      }, 6000);
    }, { capture: true });

    /* Frame counter: 36 exposures across the page */
    const expEl = document.querySelector('.exp b');
    let lastFrame = '';
    const updateExp = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      const f = String(1 + Math.round(p * 35)).padStart(2, '0');
      if (f !== lastFrame && expEl) { expEl.textContent = f; lastFrame = f; }
    };
    updateExp();
    on(window, 'scroll', updateExp, { passive: true });

    /* Viewfinder cursor (mouse and trackpad only) */
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const cursor = document.querySelector<HTMLElement>('.cursor');
    if (fine && !reduce && cursor) {
      html.classList.add('has-cursor');
      const dot = cursor.querySelector<HTMLElement>('.cursor__dot')!;
      const frame = cursor.querySelector<HTMLElement>('.cursor__frame')!;
      const label = cursor.querySelector<HTMLElement>('.cursor__label')!;
      const m = { x: innerWidth / 2, y: innerHeight / 2 };
      const f = { x: m.x - 11, y: m.y - 11, w: 22, h: 22 };
      let target: HTMLElement | null = null;
      let framed: HTMLElement | null = null;
      let pressed = false;
      let shown = false;

      on(document, 'pointermove', e => {
        const pe = e as PointerEvent;
        if (pe.pointerType !== 'mouse') return;
        m.x = pe.clientX; m.y = pe.clientY;
        if (!shown) { shown = true; cursor.style.opacity = '1'; f.x = m.x - 11; f.y = m.y - 11; }
      });
      on(document.documentElement, 'pointerleave', () => { shown = false; cursor.style.opacity = '0'; });
      on(document, 'pointerdown', () => { pressed = true; });
      on(document, 'pointerup', () => { pressed = false; });
      on(document, 'pointerover', e => {
        const el = (e.target as HTMLElement).closest<HTMLElement>('[data-frame], a, button, summary, label, [data-cursor], input, textarea, select');
        if (el === target) return;
        target = el;
        framed = el?.closest<HTMLElement>('[data-frame]') ?? null;
        const text = el?.closest<HTMLElement>('[data-cursor]')?.dataset.cursor ?? '';
        label.textContent = text;
        cursor.classList.toggle('is-text', !!el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
        cursor.classList.toggle('is-link', !!el && !framed);
      });

      const tick = () => {
        dot.style.transform = `translate3d(${m.x}px, ${m.y}px, 0)`;
        label.style.transform = `translate3d(${m.x + 16}px, ${m.y + 14}px, 0)`;
        let tx: number, ty: number, tw: number, th: number;
        if (framed && framed.isConnected) {
          const r = framed.getBoundingClientRect();
          const pad = 10;
          tx = r.left - pad; ty = r.top - pad; tw = r.width + pad * 2; th = r.height + pad * 2;
        } else {
          const s = target ? 46 : 22;
          tw = th = s; tx = m.x - s / 2; ty = m.y - s / 2;
        }
        if (pressed) { tx += tw * 0.08; ty += th * 0.08; tw *= 0.84; th *= 0.84; }
        const k = framed ? 0.22 : 0.3;
        f.x += (tx - f.x) * k; f.y += (ty - f.y) * k; f.w += (tw - f.w) * k; f.h += (th - f.h) * k;
        frame.style.transform = `translate3d(${f.x}px, ${f.y}px, 0)`;
        frame.style.width = `${f.w}px`;
        frame.style.height = `${f.h}px`;
      };
      gsap.ticker.add(tick);
      cleanups.push(() => { gsap.ticker.remove(tick); html.classList.remove('has-cursor'); });
    }

    /* Footer flashlight: the wordmark sits in the dark until your light passes over it */
    const word = document.querySelector<HTMLElement>('.footer__word');
    if (word && !reduce) {
      const L = { x: 50, y: 50, tx: 50, ty: 50 };
      let active = false;
      let moved = false;
      on(word.parentElement, 'pointermove', e => {
        const r = word.getBoundingClientRect();
        const pe = e as PointerEvent;
        L.tx = ((pe.clientX - r.left) / r.width) * 100;
        L.ty = ((pe.clientY - r.top) / r.height) * 100;
        moved = true;
      });
      const st = ScrollTrigger.create({
        trigger: word, start: 'top bottom', end: 'bottom top', refreshPriority: -1,
        onToggle: s => { active = s.isActive; },
        onUpdate: s => { if (fine && !moved) { L.tx = 10 + s.progress * 120; L.ty = 55; } },
      });
      const tick = () => {
        if (!active) return;
        if (!fine) {
          // Phones: the light sweeps slowly back and forth across the name
          const t = performance.now() / 1000;
          L.tx = 50 + 46 * Math.sin(t * 0.55); L.ty = 50 + 18 * Math.sin(t * 0.9 + 1);
        }
        L.x += (L.tx - L.x) * 0.1; L.y += (L.ty - L.y) * 0.1;
        word.style.setProperty('--fx', `${L.x}%`);
        word.style.setProperty('--fy', `${L.y}%`);
      };
      gsap.ticker.add(tick);
      gsap.from(word.querySelectorAll('.footer__line'), {
        yPercent: 100, stagger: 0.12, ease: 'none',
        scrollTrigger: { trigger: word, start: 'top bottom', end: 'bottom bottom', scrub: true, refreshPriority: -1 },
      });
      cleanups.push(() => { gsap.ticker.remove(tick); st.kill(); });
    }

    return () => cleanups.forEach(fn => fn());
  }, [router]);

  /* Every page */
  useEffect(() => {
    const reduce = prefersReduced();
    const lenis = getLenis();
    const iris = irisRef.current;
    const timers: number[] = [];

    if (!firstPage.current) {
      if (navigating.current) {
        lenis?.scrollTo(0, { immediate: true, force: true });
        window.scrollTo(0, 0);
      }
      lenis?.start();
      if (iris && !reduce) {
        gsap.fromTo(iris, { autoAlpha: 1, '--iris': '0vmax' }, {
          '--iris': '95vmax', duration: 1.1, ease: 'expo.inOut', delay: 0.05,
          onComplete: () => { gsap.set(iris, { autoAlpha: 0 }); },
        });
      }
      navigating.current = false;
      // Arriving at /#drop etc. from another page
      if (location.hash) {
        timers.push(window.setTimeout(() => {
          ScrollTrigger.refresh();
          const el = document.querySelector(location.hash);
          if (el) lenis ? lenis.scrollTo(el as HTMLElement, { immediate: true, force: true }) : el.scrollIntoView();
        }, 120));
      }
    }
    firstPage.current = false;

    if (reduce) return () => timers.forEach(clearTimeout);

    const tiltOff: Array<() => void> = [];
    const ctx = gsap.context(() => {
      /* Titles rise letter by letter out of a mask */
      document.querySelectorAll<HTMLElement>('[data-split]').forEach(el => {
        SplitText.create(el, {
          type: 'lines,chars', mask: 'lines', autoSplit: true, linesClass: 'ln', charsClass: 'ch',
          onSplit: self => {
            gsap.set(el, { opacity: 1 });
            return gsap.from(self.chars, {
              yPercent: 115, rotate: 4, duration: 1.15, ease: 'expo.out', stagger: 0.022,
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            });
          },
        });
      });

      /* Small mono labels decode themselves */
      document.querySelectorAll<HTMLElement>('[data-scramble]').forEach(el => {
        const text = el.textContent || '';
        gsap.to(el, {
          duration: 1.2, ease: 'none',
          scrambleText: { text, chars: '0123456789+/·', speed: 0.5, revealDelay: 0.2 },
          scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        });
      });

      /* Photos arrive in full color: a wipe up from the bottom with a quick flash that settles */
      const dev = gsap.utils.toArray<HTMLElement>('[data-develop]');
      if (dev.length) {
        gsap.set(dev, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.14, filter: FLASHED });
        ScrollTrigger.batch(dev, {
          start: 'top 92%', once: true,
          onEnter: b => gsap.to(b, {
            clipPath: 'inset(0% 0% 0% 0%)', scale: 1, filter: NORMAL, duration: 1.4, ease: 'expo.out', stagger: 0.1,
            clearProps: 'filter,scale',
          }),
        });
      }

      /* Photos you can pick up: they tilt toward the cursor (mouse only) */
      if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
        document.querySelectorAll<HTMLElement>('[data-tilt]').forEach(el => {
          gsap.set(el, { transformPerspective: 900 });
          const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' });
          const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' });
          const move = (e: PointerEvent) => {
            const r = el.getBoundingClientRect();
            ry(((e.clientX - r.left) / r.width - 0.5) * 14);
            rx(-((e.clientY - r.top) / r.height - 0.5) * 14);
          };
          const leave = () => { rx(0); ry(0); };
          el.addEventListener('pointermove', move);
          el.addEventListener('pointerleave', leave);
          tiltOff.push(() => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); });
        });
      }

      /* Product cards rise in */
      const cards = gsap.utils.toArray<HTMLElement>('.card');
      if (cards.length) {
        gsap.set(cards, { y: 70, opacity: 0 });
        ScrollTrigger.batch(cards, {
          start: 'top 92%', once: true,
          onEnter: b => gsap.to(b, { y: 0, opacity: 1, stagger: 0.09, duration: 1.2, ease: 'expo.out' }),
        });
      }
    });

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    timers.push(window.setTimeout(refresh, 400));
    window.addEventListener('load', refresh);

    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('load', refresh);
      tiltOff.forEach(f => f());
      ctx.revert();
    };
  }, [pathname]);

  return (
    <>
      <div className="iris" ref={irisRef} aria-hidden="true" />
      <div className="cursor" aria-hidden="true">
        <span className="cursor__frame"><i /><i /><i /><i /></span>
        <span className="cursor__dot" />
        <span className="cursor__label mono" />
      </div>
      <div className="exp mono" aria-hidden="true">36 exp · <b>01</b></div>
    </>
  );
}
