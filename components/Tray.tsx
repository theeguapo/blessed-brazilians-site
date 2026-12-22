'use client';

import { useEffect, useRef } from 'react';
import { composePrint, createTray } from '@/lib/gl/tray';
import { adaptive } from '@/lib/gl/core';
import { gsap, ScrollTrigger, prefersReduced, setupGsap } from '@/lib/smooth';

/* The opening. A print lies in developer under the safelight.
   Stir it (mouse or finger) and the picture comes up faster. Click or tap and the white light comes on. */
export default function Tray({ photo, title, titleTall, note }: { photo: string; title: string[]; titleTall: string[]; note: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const hero = canvas.closest<HTMLElement>('.hero')!;
    const html = document.documentElement;
    const tray = prefersReduced() ? null : createTray(canvas);
    if (!tray) { hero.classList.add('is-still'); return; }
    setupGsap();

    const S = { power: 0, white: 0, lift: 0 };
    let scale = Math.min(devicePixelRatio || 1, 1.5);
    let paper: [number, number] = [0.6, 0.38];
    let img: HTMLImageElement | null = null;
    let raf = 0, visible = true, last = 0, t = 0, lastStir = -1e9, nextDrop = 1.4, dead = false;
    let w = 0, h = 0;

    const compose = () => {
      const cs = getComputedStyle(html);
      const tall = h > w;
      const long = Math.min(2048, Math.max(w, h) * Math.min(devicePixelRatio || 1, 2) * 0.9);
      const k = long / Math.max(paper[0], paper[1]);
      tray.setPrint(composePrint(img, paper[0] * k, paper[1] * k,
        { display: cs.getPropertyValue('--font-archivo'), hand: cs.getPropertyValue('--font-hand') }, tall ? titleTall : title, note));
    };
    const size = () => {
      canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale);
      tray.resize();
    };
    const layout = () => {
      const nw = canvas.clientWidth, nh = canvas.clientHeight;
      if (nw === w && Math.abs(nh - h) < 120) return; // ignore the phone address bar
      w = nw; h = nh;
      const asp = w / h;
      paper = w > h ? [Math.min(asp * 0.43, 0.8), 0.375] : [asp * 0.44, 0.355];
      size(); compose();
    };
    const slow = adaptive(scale, 0.6, s => { scale = s; size(); });

    const frame = (now: number) => {
      raf = visible && !dead ? requestAnimationFrame(frame) : 0;
      const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016);
      last = now; t += dt;
      slow(now);
      // Nobody stirring: a drip falls now and then
      if (t > nextDrop) {
        const idle = now - lastStir > 2500;
        tray.drop(0.2 + Math.random() * 0.6, 0.25 + Math.random() * 0.5, 0.022, idle ? 0.3 : 0.1);
        nextDrop = t + (idle ? 1.5 : 3.5) + Math.random() * 1.4;
      }
      tray.render({ time: t, dt, base: 0.13 * S.power, lift: S.lift, white: S.white, power: S.power, paper, angle: w > h ? -0.016 : -0.022 });
    };
    const wake = () => { if (!raf && visible && !dead) { last = 0; raf = requestAnimationFrame(frame); } };

    let ctx: gsap.Context | undefined;
    const start = async () => {
      layout();
      const im = new Image();
      im.src = photo;
      const cs = getComputedStyle(html);
      await Promise.race([
        Promise.all([
          im.decode().then(() => { img = im; }).catch(() => {}),
          document.fonts.load(`extra-condensed 800 100px ${cs.getPropertyValue('--font-archivo')}`, 'CAPÍTULO 01').catch(() => {}),
          document.fonts.load(`40px ${cs.getPropertyValue('--font-hand')}`).catch(() => {}),
        ]),
        new Promise(r => setTimeout(r, 4000)),
      ]);
      if (dead) return;
      compose();
      im.complete || im.addEventListener('load', () => { img = im; compose(); });
      hero.classList.add('is-live');
      wake();
      ctx = gsap.context(() => {
        // The safelight stutters on
        gsap.timeline()
          .to(S, { power: 0.5, duration: 0.05 }, 0.15).to(S, { power: 0.04, duration: 0.09 })
          .to(S, { power: 0.8, duration: 0.05 }, '+=0.12').to(S, { power: 0.25, duration: 0.1 })
          .to(S, { power: 1, duration: 0.7, ease: 'power2.out' })
          .add(() => { tray.drop(0.5, 0.52, 0.05, 0.8); }, 0.5);
        gsap.from('.hero__foot > *', { opacity: 0, y: 14, duration: 1.1, stagger: 0.1, ease: 'expo.out', delay: 1 });
        gsap.to(S, { lift: 1, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: true } });
        gsap.to('.hero__foot', { opacity: 0, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: '25% top', scrub: true } });
        ScrollTrigger.create({ trigger: hero, start: 'top bottom', end: 'bottom top', onToggle: s => { visible = s.isActive; wake(); } });
      });
    };

    let px = 0, py = 0;
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const sp = Math.hypot(e.clientX - px, e.clientY - py);
      px = e.clientX; py = e.clientY;
      lastStir = performance.now();
      tray.stir((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height, Math.min(0.09, 0.012 + sp * 0.0014));
    };
    const light = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('a, button')) return;
      const r = canvas.getBoundingClientRect();
      tray.drop((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height, 0.045, 0.7);
      gsap.killTweensOf(S, 'white');
      gsap.timeline()
        .to(S, { white: 1, duration: 0.05 }).to(S, { white: 0.35, duration: 0.07 })
        .to(S, { white: 1, duration: 0.05 }, '+=0.05')
        .to(S, { white: 0, duration: 1.1, ease: 'power2.inOut' }, '+=1.5');
      hero.classList.add('was-lit');
    };
    hero.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('click', light);
    const ro = new ResizeObserver(layout);
    ro.observe(canvas);
    const lost = (e: Event) => { e.preventDefault(); dead = true; cancelAnimationFrame(raf); hero.classList.remove('is-live'); hero.classList.add('is-still'); };
    canvas.addEventListener('webglcontextlost', lost);
    start();

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener('webglcontextlost', lost);
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('click', light);
      ro.disconnect();
      ctx?.revert();
      hero.classList.remove('is-live');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={ref} className="hero__canvas" aria-hidden="true" />;
}
