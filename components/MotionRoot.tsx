'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { gsap, ScrollTrigger, SplitText, getLenis, prefersReduced, setupGsap, NEGATIVE, DEVELOPED } from '@/lib/smooth';

/* Site-wide motion, mounted once in the layout:
   - the shutter: a slit of light crosses the screen between pages, like a camera's focal plane shutter
   - the header takes the colour of the light it sits in (data-tone on each section)
   - the footer light: a cross of sun on the wordmark, moved by the pointer
   - per page: titles that rise, photos that develop from negative, notes that write themselves */
export default function MotionRoot() {
  const pathname = usePathname();
  const router = useRouter();
  const shutterRef = useRef<HTMLDivElement>(null);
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
    const shutter = shutterRef.current;
    const cleanups: Array<() => void> = [];
    const on = (el: EventTarget | null, ev: string, fn: EventListener, opts?: AddEventListenerOptions) => {
      if (!el) return;
      el.addEventListener(ev, fn, opts);
      cleanups.push(() => el.removeEventListener(ev, fn, opts));
    };

    /* Clicks (capture phase, before Next's Link handler): same-page anchors scroll smoothly,
       links to another page close the shutter first, then navigate */
    on(document, 'click', e => {
      const me = e as MouseEvent;
      if (me.defaultPrevented || me.button !== 0 || me.metaKey || me.ctrlKey || me.shiftKey || me.altKey) return;
      const t = me.target as HTMLElement;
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

      if (reduce || !shutter || navigating.current) return;
      me.preventDefault();
      navigating.current = true;
      lenis?.stop();
      gsap.timeline()
        .set(shutter, { autoAlpha: 1, xPercent: -104 })
        .to(shutter, { xPercent: 0, duration: 0.55, ease: 'power3.inOut' })
        .add(() => router.push(url.pathname + url.search + url.hash, { scroll: false }));
      // Safety net: never leave the screen shut if the route doesn't change.
      setTimeout(() => {
        if (!navigating.current) return;
        navigating.current = false;
        lenis?.start();
        gsap.to(shutter, { xPercent: 104, duration: 0.6, ease: 'power3.inOut', onComplete: () => { gsap.set(shutter, { autoAlpha: 0 }); } });
      }, 6000);
    }, { capture: true });

    /* Footer: sun through the wall, across the name */
    const word = document.querySelector<HTMLElement>('.footer__word');
    if (word && !reduce) {
      const L = { x: 0.3, y: 0.5, tx: 0.3, ty: 0.5 };
      let active = false, last = -1e9;
      on(word.parentElement, 'pointermove', e => {
        const pe = e as PointerEvent;
        if (pe.pointerType !== 'mouse') return;
        const r = word.getBoundingClientRect();
        L.tx = (pe.clientX - r.left) / r.width; L.ty = (pe.clientY - r.top) / r.height;
        last = performance.now();
      });
      const io = new IntersectionObserver(([en]) => { active = en.isIntersecting; });
      io.observe(word);
      const tick = (time: number) => {
        if (!active) return;
        if (performance.now() - last > 2500) { L.tx = 0.5 + 0.38 * Math.sin(time * 0.32); L.ty = 0.5 + 0.1 * Math.sin(time * 0.5); }
        L.x += (L.tx - L.x) * 0.06; L.y += (L.ty - L.y) * 0.06;
        word.style.setProperty('--fx', `${(L.x * word.clientWidth).toFixed(1)}px`);
        word.style.setProperty('--fy', `${(L.y * word.clientHeight).toFixed(1)}px`);
      };
      gsap.ticker.add(tick);
      cleanups.push(() => { gsap.ticker.remove(tick); io.disconnect(); });
    }

    return () => cleanups.forEach(fn => fn());
  }, [router]);

  /* Every page */
  useEffect(() => {
    const reduce = prefersReduced();
    const lenis = getLenis();
    const shutter = shutterRef.current;
    const timers: number[] = [];

    if (!firstPage.current) {
      if (navigating.current) {
        lenis?.scrollTo(0, { immediate: true, force: true });
        window.scrollTo(0, 0);
      }
      lenis?.start();
      if (shutter && !reduce) {
        gsap.fromTo(shutter, { autoAlpha: 1, xPercent: 0 }, {
          xPercent: 104, duration: 0.75, ease: 'power3.inOut', delay: 0.05,
          onComplete: () => { gsap.set(shutter, { autoAlpha: 0 }); },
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

    /* Header takes the colour of whatever light it's in */
    const toned = Array.from(document.querySelectorAll<HTMLElement>('[data-tone]')).filter(el => el !== document.documentElement);
    let toneRaf = 0;
    const tone = () => {
      toneRaf = 0;
      const el = toned.find(s => { const r = s.getBoundingClientRect(); return r.top <= 36 && r.bottom > 36; });
      document.documentElement.dataset.nav = el?.dataset.tone ?? 'paper';
    };
    let lastY = scrollY;
    const onScroll = () => {
      // Out of the way going down, back as soon as you scroll up
      const y = scrollY;
      if (Math.abs(y - lastY) > 6) { document.documentElement.classList.toggle('nav-away', y > lastY && y > 160); lastY = y; }
      if (!toneRaf) toneRaf = requestAnimationFrame(tone);
    };
    document.documentElement.classList.remove('nav-away');
    tone();
    window.addEventListener('scroll', onScroll, { passive: true });
    timers.push(window.setTimeout(tone, 900));
    const offTone = () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(toneRaf); };

    if (reduce) return () => { timers.forEach(clearTimeout); offTone(); };

    const ctx = gsap.context(() => {
      /* Titles rise letter by letter out of a mask */
      document.querySelectorAll<HTMLElement>('[data-split]').forEach(el => {
        SplitText.create(el, {
          type: 'lines,chars', mask: 'lines', autoSplit: true, linesClass: 'ln', charsClass: 'ch',
          onSplit: self => {
            gsap.set(el, { opacity: 1 });
            return gsap.from(self.chars, {
              yPercent: 115, duration: 1.15, ease: 'expo.out', stagger: 0.022,
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            });
          },
        });
      });

      /* Red pencil notes write themselves */
      document.querySelectorAll<HTMLElement>('.write').forEach(el =>
        gsap.to(el, { clipPath: 'inset(-20% -5% -20% -4%)', duration: 1.1, ease: 'power2.inOut', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));

      /* Photos develop from negative to print as they arrive */
      const dev = gsap.utils.toArray<HTMLElement>('[data-develop]');
      if (dev.length) {
        gsap.set(dev, { filter: NEGATIVE });
        ScrollTrigger.batch(dev, {
          start: 'top 92%', once: true,
          onEnter: b => gsap.to(b, { filter: DEVELOPED, duration: 1.8, ease: 'power2.inOut', stagger: 0.12, clearProps: 'filter' }),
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
      offTone();
      ctx.revert();
    };
  }, [pathname]);

  return (
    <>
      <div className="shutter" ref={shutterRef} aria-hidden="true" />
    </>
  );
}
