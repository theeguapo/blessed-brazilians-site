'use client';

import { useEffect } from 'react';
import { gsap, ScrollTrigger, SplitText, getLenis, prefersReduced, setupGsap, FLASHED, NORMAL } from '@/lib/smooth';

/* Homepage scenes ("Revelação": the site works like a darkroom).
   Loader -> hero flashlight + flash -> marquee -> "revelar" -> the cross of light -> contact sheet -> shop -> prints in the tray.
   Works on the server-rendered markup in app/page.tsx. Site-wide pieces (cursor, iris, footer light) live in MotionRoot. */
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
    const reduce = prefersReduced();

    /* Design panel: fonts + accent, remembered per browser (only with ?design=1) */
    const params = new URLSearchParams(location.search);
    if (params.get('design') === '1') { try { sessionStorage.setItem('bb-design-panel', '1'); } catch {} }
    let showPanel = params.get('design') === '1';
    try { showPanel = showPanel || sessionStorage.getItem('bb-design-panel') === '1'; } catch {}
    html.classList.toggle('show-design', showPanel);
    let saved: { fonts?: string; accent?: string } = {};
    try { saved = JSON.parse(localStorage.getItem('bb-design') || '{}'); } catch {}
    if (!showPanel) saved = {};
    const state = { fonts: params.get('fonts') || saved.fonts || '4', accent: params.get('accent') || saved.accent || 'none' };
    const applyDesign = () => {
      html.dataset.fonts = state.fonts;
      html.dataset.accent = state.accent;
      if (showPanel) { try { localStorage.setItem('bb-design', JSON.stringify(state)); } catch {} }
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

    /* Countdown: each number drops in when it changes */
    const cd = $('[data-drop]');
    const target = cd ? new Date(cd.dataset.drop!).getTime() : 0;
    const countdown = (animate: boolean) => {
      if (!cd) return;
      const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      const v: Record<string, number> = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
      for (const k in v) {
        const el = cd.querySelector<HTMLElement>(`[data-u="${k}"]`);
        const txt = String(v[k]).padStart(2, '0');
        if (el && el.textContent !== txt) {
          el.textContent = txt;
          if (animate && !reduce) gsap.fromTo(el, { yPercent: -35, opacity: 0.2 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'expo.out' });
        }
      }
    };
    countdown(false);
    const cdTimer = setInterval(() => countdown(true), 1000);
    cleanups.push(() => clearInterval(cdTimer));

    const loader = $('.loader');
    if (reduce) {
      if (loader) loader.style.display = 'none';
      return () => cleanups.forEach(f => f());
    }

    setupGsap();
    const lenis = getLenis();
    const vmin = () => Math.min(innerWidth, innerHeight);

    const ctx = gsap.context(() => {
      const draw = (el: Element | null, opts: gsap.TweenVars = {}) =>
        gsap.to(el ? el.querySelectorAll('path') : [], { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut', stagger: 0.25, ...opts });
      const write = (el: Element | null, opts: gsap.TweenVars = {}) =>
        gsap.to(el, { clipPath: 'inset(-20% -5% -20% -4%)', duration: 1.1, ease: 'power2.inOut', ...opts });

      /* ---------- Hero: a flashlight in a dark room ---------- */
      const hero = $('.hero');
      const lit = $('.hero__lit');
      const heroSplit = SplitText.create('.hero__h1', { type: 'words,chars', mask: 'chars', charsClass: 'ch' });
      gsap.set('.hero__h1', { opacity: 1 });
      const L = { x: innerWidth * 0.64, y: innerHeight * 0.42, tx: innerWidth * 0.64, ty: innerHeight * 0.42, r: 0, scroll: 0, flash: 0 };
      let lastMove = -1e9;
      let heroOn = true;
      on(hero, 'pointermove', e => {
        const pe = e as PointerEvent;
        const r = hero!.getBoundingClientRect();
        L.tx = pe.clientX - r.left; L.ty = pe.clientY - r.top;
        lastMove = performance.now();
      });
      const heroTick = () => {
        if (!heroOn || !lit || !hero) return;
        const now = performance.now();
        if (now - lastMove > 2600) {
          // Idle: the light wanders on its own (always on phones)
          const t = now / 1000, w = hero.clientWidth, h = hero.clientHeight;
          L.tx = w * (0.55 + 0.26 * Math.sin(t * 0.42)); L.ty = h * (0.42 + 0.16 * Math.sin(t * 0.71 + 1.3));
        }
        L.x += (L.tx - L.x) * 0.075; L.y += (L.ty - L.y) * 0.075;
        lit.style.setProperty('--lx', `${L.x.toFixed(1)}px`);
        lit.style.setProperty('--ly', `${L.y.toFixed(1)}px`);
        lit.style.setProperty('--lr', `${(L.r + L.scroll + L.flash).toFixed(1)}px`);
      };
      gsap.ticker.add(heroTick);
      cleanups.push(() => gsap.ticker.remove(heroTick));

      /* Click / tap anywhere on the hero: camera flash */
      on(hero, 'click', e => {
        if ((e.target as HTMLElement).closest('a, button')) return;
        const diag = Math.hypot(innerWidth, innerHeight);
        gsap.timeline()
          .set('.hero__flash', { opacity: 1 }, 0)
          .to('.hero__flash', { opacity: 0, duration: 1, ease: 'power3.out' }, 0.09)
          .to(L, { flash: diag, duration: 0.06, ease: 'none' }, 0)
          .to(L, { flash: 0, duration: 1.8, ease: 'power2.inOut' }, 0.35)
          .fromTo('.hero__media', { scale: 1.025 }, { scale: 1, duration: 0.8, ease: 'expo.out' }, 0);
      });

      /* Hero leaving: the light fills the room, the frame closes in */
      gsap.timeline({
        scrollTrigger: {
          trigger: hero, start: 'top top', end: 'bottom top', scrub: true,
          onUpdate: s => { L.scroll = s.progress * Math.hypot(innerWidth, innerHeight) * 1.6; },
          onToggle: s => { heroOn = s.isActive || s.progress === 0; },
        },
      })
        .to('.hero__media', { clipPath: 'inset(7% 5% 0% 5%)', ease: 'none' }, 0)
        .to('.hero__media img', { yPercent: 10, ease: 'none' }, 0)
        .to('.hero__title', { yPercent: -50, opacity: 0, ease: 'none' }, 0);

      /* ---------- Loader (full version once per visit), then hero intro ---------- */
      let seen = false;
      try { seen = sessionStorage.getItem('bb-seen') === '1'; sessionStorage.setItem('bb-seen', '1'); } catch {}
      lenis?.stop();
      const intro = gsap.timeline({ paused: true })
        .from('.hero__media', { scale: 1.3, duration: 2, ease: 'expo.out' }, 0)
        .to(L, { r: Math.max(220, vmin() * 0.34), duration: 1.6, ease: 'expo.out' }, 0.15)
        .from(heroSplit.chars, { yPercent: 120, rotate: 6, duration: 1.3, ease: 'expo.out', stagger: 0.035 }, 0.3)
        .add(write($('.hero__note'), { duration: 0.8 }), 1.0)
        .add(draw($('.hero__underline')), 1.1)
        .from('.nav, .hero__foot, .hero__kicker, .exp', { opacity: 0, duration: 0.8, stagger: 0.05 }, 0.6);
      const startIntro = () => { if (loader) loader.style.display = 'none'; lenis?.start(); intro.play(); };

      if (seen || !loader) {
        gsap.to(loader, { autoAlpha: 0, duration: 0.45, ease: 'power2.out', onComplete: startIntro });
      } else {
        const count = { v: 0 };
        const countEl = $('.loader__count');
        gsap.timeline({ onComplete: startIntro })
          .from('.loader__vf i', { scale: 2.2, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.05 }, 0)
          .from('.loader p.mono', { opacity: 0, duration: 0.5 }, 0.1)
          .to(count, {
            v: 36, duration: 1.5, ease: 'power2.inOut',
            onUpdate: () => { if (countEl) countEl.textContent = String(Math.round(count.v)).padStart(2, '0'); },
          }, 0.1)
          .to('.loader__vf', { scale: 0.82, duration: 1.5, ease: 'power2.inOut' }, 0.1)
          // the first exposure: flash
          .set('.loader__flash', { opacity: 1 }, 1.75)
          .set('.loader__count, .loader__vf, .loader p', { opacity: 0 }, 1.8)
          .to(loader, { backgroundColor: 'rgba(0,0,0,0)', duration: 0.01 }, 1.8)
          .add(() => { lenis?.start(); intro.play(); }, 1.8)
          .to('.loader__flash', { opacity: 0, duration: 1.1, ease: 'power2.out' }, 1.85);
      }

      /* ---------- Marquee follows scroll speed and direction ---------- */
      const marquee = gsap.to('.marquee__inner', { xPercent: -50, repeat: -1, duration: 30, ease: 'none' });
      if (lenis) {
        let dir = 1;
        const off = lenis.on('scroll', ({ velocity }: { velocity: number }) => {
          if (velocity) dir = velocity > 0 ? 1 : -1;
          gsap.to(marquee, { timeScale: dir * (1 + Math.min(Math.abs(velocity) * 0.3, 6)), duration: 0.4, overwrite: true });
        });
        cleanups.push(off);
      }

      /* ---------- Revelar ---------- */
      gsap.from('.define__list li', {
        clipPath: 'inset(0% 100% 0% 0%)', x: -20, duration: 1.2, ease: 'expo.out', stagger: 0.18,
        scrollTrigger: { trigger: '.define__list', start: 'top 82%', once: true },
      });
      gsap.to('.statement__text .w', { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: '.statement__text', start: 'top 80%', end: 'bottom 45%', scrub: true } });
      gsap.to('.circled .scribble path', { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.circled', start: 'top 70%', end: 'top 40%', scrub: true } });
      ScrollTrigger.create({
        trigger: '.statement__aside', start: 'top 80%', once: true,
        onEnter: () => { write($('.statement__aside')); draw($('.arrow'), { delay: 0.6 }); },
      });

      /* ---------- The cross of light (pinned) ----------
         A tiny focus mark in a black frame opens into a slit of light shaped like a cross,
         holds, then opens all the way into the drop photo. */
      const win = $('.aperture__win');
      const glow = $('.aperture__glow i');
      const apTitle = SplitText.create('.aperture__h2', { type: 'chars', mask: 'chars', charsClass: 'ch' });
      gsap.set('.aperture__h2', { opacity: 1 });
      const S = { a: 1.5, top: 9, bot: 16, side: 9 };
      const setCross = () => {
        if (!win || !glow) return;
        const w = win.clientWidth, h = win.clientHeight, cx = w / 2, cy = h * 0.47;
        const { a, top, bot, side } = S;
        const pts = [[cx - a, cy - top], [cx + a, cy - top], [cx + a, cy - a], [cx + side, cy - a], [cx + side, cy + a], [cx + a, cy + a],
          [cx + a, cy + bot], [cx - a, cy + bot], [cx - a, cy + a], [cx - side, cy + a], [cx - side, cy - a], [cx - a, cy - a]];
        const clip = `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
        win.style.clipPath = clip;
        glow.style.clipPath = clip;
      };
      const fstops = ['16', '11', '8', '5.6', '4', '2.8', '2', '1.4'];
      const fEl = $('[data-hud="f"]'), focusEl = $('[data-hud="focus"]'), expEl = $('[data-hud="exp"]');
      const big = () => Math.max(innerWidth, innerHeight) * 1.2;
      const apTl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: '.aperture__pin', start: 'top top', end: () => `+=${innerHeight * (innerWidth < 769 ? 1.8 : 2.4)}`,
          pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: s => {
            const p = s.progress;
            if (fEl) fEl.textContent = `f/${fstops[Math.min(fstops.length - 1, Math.floor(p * 1.6 * fstops.length))]}`;
            if (focusEl) focusEl.textContent = p > 0.62 ? '∞' : `${(0.6 + p * 9).toFixed(1)} m`;
            if (expEl) expEl.textContent = p > 0.5 ? '1/60' : '1/1000';
          },
          onRefresh: setCross,
        },
        onUpdate: setCross,
      })
        // the cross takes shape
        .to(S, { a: () => vmin() * 0.016, side: () => vmin() * 0.17, top: () => vmin() * 0.15, bot: () => vmin() * 0.36, duration: 0.3, ease: 'power2.out' }, 0)
        .fromTo('.aperture__win img', { scale: 1.45 }, { scale: 1, duration: 1 }, 0)
        // keep the shirt print (about a third of the way down the photo) under the cross, then settle as it opens
        .fromTo('.aperture__win img', { yPercent: 14 }, { yPercent: 0, duration: 0.17, ease: 'power2.inOut' }, 0.45)
        // light pours through the slit, then settles to the real exposure as it opens
        .fromTo('.aperture__win img', { filter: 'brightness(2.4) contrast(1.15)' }, { filter: 'brightness(1) contrast(1)', duration: 0.35 }, 0.45)
        .fromTo('.aperture__glow', { opacity: 0 }, { opacity: 0.85, duration: 0.25 }, 0.05)
        .to('.aperture__line', { opacity: 1, duration: 0.1 }, 0.12)
        // hold: let it breathe, the light swells a little
        .to(S, { a: () => vmin() * 0.022, side: () => vmin() * 0.19, top: () => vmin() * 0.17, bot: () => vmin() * 0.4, duration: 0.15 }, 0.3)
        .to('.aperture__line', { opacity: 0, duration: 0.1 }, 0.42)
        // and it opens into the room
        .to(S, { a: big, side: big, top: big, bot: big, duration: 0.38, ease: 'power3.in' }, 0.45)
        .to('.aperture__glow', { opacity: 0, duration: 0.2 }, 0.62)
        .to('.vf--ap', { scale: 1.25, opacity: 0, duration: 0.25 }, 0.62)
        .to('.aperture__shade', { opacity: 1, duration: 0.2 }, 0.75)
        .from(apTitle.chars, { yPercent: 115, duration: 0.18, stagger: 0.012 }, 0.8)
        .from('.aperture__kicker, .aperture__copy', { opacity: 0, y: 20, duration: 0.12 }, 0.86);
      setCross();
      cleanups.push(() => { apTl.scrollTrigger?.kill(); });

      /* ---------- Contact sheet: frames develop from negative as they pass ---------- */
      const mm = gsap.matchMedia();
      mm.add('(min-width: 769px)', () => {
        const track = $('.film__track');
        if (!track) return;
        const dist = () => track.scrollWidth - innerWidth;
        const slide = gsap.to(track, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: { trigger: '.film__pin', start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 },
        });
        $$('.frame').forEach(fr => {
          const img = fr.querySelector('img');
          // a warm light leak washes across each frame as it passes the middle
          const leak = fr.querySelector('.frame__leak');
          if (leak) gsap.fromTo(leak, { xPercent: -110, opacity: 0 }, { keyframes: { xPercent: [-110, 0, 110], opacity: [0, 1, 0] }, ease: 'none', scrollTrigger: { trigger: fr, containerAnimation: slide, start: 'left 85%', end: 'left 15%', scrub: true } });
          gsap.fromTo(img, { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: fr, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true } });
          const note = fr.querySelector('.frame__note');
          if (note) gsap.to(note, { clipPath: 'inset(-20% -5% -20% -4%)', duration: 0.9, ease: 'power2.inOut', scrollTrigger: { trigger: fr, containerAnimation: slide, start: 'left 45%', once: true } });
        });
        // the strip leans with your scroll speed
        if (lenis) {
          const skew = gsap.quickTo('.film__strip', 'skewX', { duration: 0.6, ease: 'power3' });
          const off = lenis.on('scroll', ({ velocity }: { velocity: number }) => skew(gsap.utils.clamp(-8, 8, velocity * -0.35)));
          return () => off();
        }
      });
      mm.add('(max-width: 768px)', () => {
        const track = $('.film__strip');
        if (!track) return;
        // One small nudge when the strip arrives, so it's obvious it swipes
        ScrollTrigger.create({
          trigger: track, start: 'top 75%', once: true,
          onEnter: () => {
            if (track.scrollLeft > 0) return;
            const nudge = { x: 0 };
            gsap.timeline({ onUpdate: () => { track.scrollLeft = nudge.x; } })
              .to(nudge, { x: 90, duration: 0.7, ease: 'power2.inOut' })
              .to(nudge, { x: 0, duration: 0.8, ease: 'power3.inOut' }, '+=0.15');
          },
        });
        $$('.frame').forEach(fr => {
          const leak = fr.querySelector('.frame__leak');
          if (leak) gsap.fromTo(leak, { xPercent: -110, opacity: 0 }, { keyframes: { xPercent: [-110, 0, 110], opacity: [0, 1, 0] }, ease: 'none', scrollTrigger: { trigger: fr, scroller: track, horizontal: true, start: 'left 95%', end: 'left 5%', scrub: true } });
          const note = fr.querySelector('.frame__note');
          if (note) gsap.set(note, { clipPath: 'inset(-20% -5% -20% -4%)' });
        });
      });
      cleanups.push(() => mm.revert());

      gsap.from('.countdown__nums span', { yPercent: 60, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.drop__info', start: 'top 80%' } });

      /* ---------- Archive: prints come up out of an overexposed flash, in full color ---------- */
      gsap.fromTo('.polaroid', { filter: FLASHED }, {
        filter: NORMAL, stagger: 0.25, ease: 'none',
        scrollTrigger: { trigger: '.story', start: 'top 80%', end: 'center 55%', scrub: true },
      });
      ([['.p1', -60, -4], ['.p2', -150, 8], ['.p3', -20, -3]] as const).forEach(([s, y, rotate]) =>
        gsap.to(s, { y, rotate, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom top', scrub: true } }));

      /* Every "write" note draws itself in on arrival */
      $$('.write').forEach(el => {
        if (el.closest('.hero') || el.classList.contains('statement__aside')) return;
        ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => { write(el, { delay: 0.2 }); } });
      });
    });

    return () => {
      cleanups.forEach(f => f());
      ctx.revert();
      lenis?.start();
      if (loader) loader.style.display = '';
    };
  }, []);

  return null;
}
