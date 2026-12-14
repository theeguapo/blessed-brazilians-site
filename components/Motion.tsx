'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

/* All page behaviour: design panel, clocks, countdown, menu, smooth scroll and scroll animations.
   Works on the server-rendered markup in app/page.tsx. */
export default function Motion() {
  useEffect(() => {
    const html = document.documentElement;
    const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);
    const $$ = <T extends Element = HTMLElement>(s: string) => Array.from(document.querySelectorAll<T>(s));
    const cleanups: Array<() => void> = [];
    const on = (el: EventTarget | null, ev: string, fn: EventListener) => {
      if (!el) return;
      el.addEventListener(ev, fn);
      cleanups.push(() => el.removeEventListener(ev, fn));
    };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    html.classList.toggle('no-motion', reduce);

    /* Design panel: fonts + accent, remembered per browser */
    const params = new URLSearchParams(location.search);
    let saved: { fonts?: string; accent?: string } = {};
    try { saved = JSON.parse(localStorage.getItem('bb-design') || '{}'); } catch {}
    const state = { fonts: params.get('fonts') || saved.fonts || '1', accent: params.get('accent') || saved.accent || 'none' };
    const applyDesign = () => {
      html.dataset.fonts = state.fonts;
      html.dataset.accent = state.accent;
      try { localStorage.setItem('bb-design', JSON.stringify(state)); } catch {}
      $$<HTMLButtonElement>('[data-set-fonts]').forEach(b => b.classList.toggle('on', b.dataset.setFonts === state.fonts));
      $$<HTMLButtonElement>('[data-set-accent]').forEach(b => b.classList.toggle('on', b.dataset.setAccent === state.accent));
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    };
    applyDesign();
    const panelBody = $('.panel__body');
    on($('.panel__toggle'), 'click', e => {
      if (!panelBody) return;
      const open = panelBody.hidden;
      panelBody.hidden = !open;
      (e.currentTarget as HTMLElement).setAttribute('aria-expanded', String(open));
    });
    on($('[data-panel]'), 'click', e => {
      const b = (e.target as HTMLElement).closest('button');
      if (!b) return;
      if (b.dataset.setFonts) { state.fonts = b.dataset.setFonts; applyDesign(); }
      if (b.dataset.setAccent) { state.accent = b.dataset.setAccent; applyDesign(); }
    });

    /* Tap to reveal product notes on touch screens */
    on($('.grid'), 'click', e => {
      const card = (e.target as HTMLElement).closest('.card');
      if (!card || !matchMedia('(hover: none)').matches) return;
      if (!card.classList.contains('is-open')) {
        e.preventDefault();
        $$('.card.is-open').forEach(c => c.classList.remove('is-open'));
        card.classList.add('is-open');
      }
    });

    /* Clocks */
    const tick = () => $$('.clock').forEach(c => {
      const t = new Intl.DateTimeFormat('en-US', { timeZone: c.dataset.tz, hour: 'numeric', minute: '2-digit' }).format(new Date());
      c.textContent = `${c.dataset.label} ${t}`;
    });
    tick();
    const clockTimer = setInterval(tick, 15000);

    /* Countdown */
    const cd = $('[data-drop]');
    const target = cd ? new Date(cd.dataset.drop!).getTime() : 0;
    const countdown = () => {
      if (!cd) return;
      const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      const v: Record<string, number> = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
      for (const k in v) { const el = cd.querySelector(`[data-u="${k}"]`); if (el) el.textContent = String(v[k]).padStart(2, '0'); }
    };
    countdown();
    const cdTimer = setInterval(countdown, 1000);

    /* Sign-up forms: not connected to anything yet */
    $$<HTMLFormElement>('[data-signup]').forEach(f => on(f, 'submit', e => {
      e.preventDefault();
      const done = f.querySelector<HTMLElement>('.signup__done');
      if (done) done.hidden = false;
      const input = f.querySelector('input');
      if (input) input.value = '';
    }));

    /* Mobile menu */
    const burger = $('.nav__burger');
    const menu = $('#mobile-menu');
    const toggleMenu = () => {
      if (!menu || !burger) return;
      const open = menu.hidden;
      menu.hidden = !open;
      burger.textContent = open ? 'Close' : 'Menu';
      burger.setAttribute('aria-expanded', String(open));
    };
    on(burger, 'click', toggleMenu);
    on(menu, 'click', e => { if ((e.target as HTMLElement).tagName === 'A') toggleMenu(); });

    const loader = $('.loader');
    const stopAll = () => { clearInterval(clockTimer); clearInterval(cdTimer); cleanups.forEach(f => f()); };

    if (reduce) {
      if (loader) loader.style.display = 'none';
      return stopAll;
    }

    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    $$<HTMLAnchorElement>('a[href^="#"]').forEach(a => on(a, 'click', e => {
      const el = document.querySelector(a.getAttribute('href')!);
      if (el) { e.preventDefault(); lenis.scrollTo(el as HTMLElement, { duration: 1.4 }); }
    }));

    const ctx = gsap.context(() => {
      const draw = (el: Element | null, opts: gsap.TweenVars = {}) =>
        gsap.to(el ? el.querySelectorAll('path') : [], { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut', stagger: 0.25, ...opts });
      const write = (el: Element | null, opts: gsap.TweenVars = {}) =>
        gsap.to(el, { clipPath: 'inset(-20% -5% -20% -4%)', duration: 1.1, ease: 'power2.inOut', ...opts });

      /* Loader, then hero intro */
      lenis.stop();
      const count = { v: 0 };
      const countEl = $('.loader__count');
      gsap.timeline({ onComplete: () => { if (loader) loader.style.display = 'none'; lenis.start(); } })
        .to(count, { v: 100, duration: 1.3, ease: 'power1.inOut', onUpdate: () => { if (countEl) countEl.textContent = String(Math.round(count.v)).padStart(3, '0'); } }, 0)
        .add(draw($('.loader .scribble'), { duration: 1.1 }), 0.1)
        .to(loader, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, 1.5)
        .from('.hero__media img', { scale: 1.35, duration: 1.6, ease: 'expo.out' }, 1.7)
        .add(write($('.hero h1'), { duration: 1.2 }), 2.0)
        .add(draw($('.hero__underline')), 2.9)
        .add(write($('.hero__note'), { duration: 0.7 }), 3.4)
        .from('.nav, .hero__foot', { opacity: 0, duration: 0.8 }, 2.2);

      /* Hero frames inward as you scroll away */
      gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
        .to('.hero__media', { clipPath: 'inset(8% 5% 0% 5%)', ease: 'none' }, 0)
        .to('.hero__media img', { yPercent: 12, ease: 'none' }, 0)
        .to('.hero__title', { yPercent: -60, opacity: 0, ease: 'none' }, 0);

      /* Marquee follows scroll speed and direction */
      const marquee = gsap.to('.marquee__inner', { xPercent: -50, repeat: -1, duration: 24, ease: 'none' });
      let dir = 1;
      lenis.on('scroll', ({ velocity }: { velocity: number }) => {
        if (velocity) dir = velocity > 0 ? 1 : -1;
        gsap.to(marquee, { timeScale: dir * (1 + Math.min(Math.abs(velocity) * 0.25, 5)), duration: 0.4, overwrite: true });
      });

      /* Statement words light up; circle and arrow draw */
      gsap.to('.statement__text .w', { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: '.statement__text', start: 'top 80%', end: 'bottom 45%', scrub: true } });
      gsap.to('.circled .scribble path', { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.circled', start: 'top 70%', end: 'top 40%', scrub: true } });
      ScrollTrigger.create({
        trigger: '.statement__aside', start: 'top 80%', once: true,
        onEnter: () => { write($('.statement__aside')); draw($('.arrow'), { delay: 0.6 }); },
      });

      /* Other titles write themselves on enter */
      $$('.write').forEach(el => {
        if (el.closest('.hero') || el.classList.contains('statement__aside')) return;
        ScrollTrigger.create({ trigger: el.closest('section') || el, start: 'top 65%', once: true, onEnter: () => write(el, { delay: 0.15 }) });
      });

      /* Drop: pinned sideways lookbook on desktop */
      const mm = gsap.matchMedia();
      mm.add('(min-width: 769px)', () => {
        const track = $('.drop__track');
        if (!track) return;
        const dist = () => track.scrollWidth - window.innerWidth;
        gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.drop__pin', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
        gsap.utils.toArray<HTMLElement>('.look img').forEach(img =>
          gsap.fromTo(img, { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.drop__pin', start: 'top top', end: () => '+=' + dist(), scrub: true } }));
      });

      gsap.from('.countdown__nums span', { yPercent: 60, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: '.drop__info', start: 'top 80%' } });

      gsap.set('.card', { y: 50, opacity: 0 });
      ScrollTrigger.batch('.card', { start: 'top 90%', onEnter: b => gsap.to(b, { y: 0, opacity: 1, stagger: 0.09, duration: 1, ease: 'expo.out' }) });

      ([['.p1', -60, -4], ['.p2', -140, 8], ['.p3', -20, -3]] as const).forEach(([s, y, rotate]) =>
        gsap.to(s, { y, rotate, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom top', scrub: true } }));

      gsap.from('.footer__word span', { yPercent: 100, stagger: 0.12, ease: 'none', scrollTrigger: { trigger: '.footer__word', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    });

    document.fonts.ready.then(() => ScrollTrigger.refresh());
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);

    return () => {
      stopAll();
      window.removeEventListener('load', onLoad);
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
      if (loader) loader.style.display = '';
    };
  }, []);

  return null;
}
