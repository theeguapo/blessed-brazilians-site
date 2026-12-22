'use client';

import { useEffect, useRef } from 'react';
import { createRoom, ROOM, type RoomState } from '@/lib/gl/room';
import { adaptive } from '@/lib/gl/core';
import { gsap, ScrollTrigger, prefersReduced, setupGsap } from '@/lib/smooth';

/* The turn of the whole page. Red room, the lamp goes out, and the light comes in through the wall.
   Scroll drives everything; the last stretch overexposes until the page is white paper. */
export default function Room({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current!;
    const canvas = root.querySelector('canvas')!;
    if (prefersReduced()) { root.classList.add('is-still'); return; }
    setupGsap();
    const room = createRoom(canvas);
    if (!room) root.classList.add('no-gl');

    // Everything the timeline touches, flattened so GSAP can tween it
    const S = { up: 0, side: 0, v: 0.012, b: 0.012, z: 12.4, y: 1.5, lamp: 1, expo: 1, sun: 0.36, sx: 0.34, haze: 1, look: 0.055 };
    const M = { x: 0, y: 0, tx: 0, ty: 0 };
    let w = 0, h = 0, scale = 1, raf = 0, on = false, dead = false, t0 = performance.now();
    const budget = () => (innerWidth < 769 ? 420_000 : 1_150_000);
    const size = () => { canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale); };
    const layout = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      if (!w || !h) return;
      scale = Math.min(devicePixelRatio || 1, Math.sqrt(budget() / (w * h)));
      size();
    };
    const slow = adaptive(1, 0.45, k => { scale = Math.min(scale, Math.sqrt(budget() / (w * h)) * k); size(); });

    const frame = (now: number) => {
      raf = on && !dead ? requestAnimationFrame(frame) : 0;
      slow(now);
      M.x += (M.tx - M.x) * 0.05; M.y += (M.ty - M.y) * 0.05;
      const asp = w / h;
      const tall = asp < 1;
      const s: RoomState = {
        ...ROOM,
        cam: [M.x * 0.5, S.y - M.y * 0.18, S.z],
        look: [M.x * 0.035, S.look + (tall ? 0.03 : 0)],
        fov: tall ? 0.74 : 0.62,
        slit: [S.v, S.b, S.up, S.side],
        // the sun follows the pointer a little, so the beams move with you
        sun: [S.sx + M.x * 0.12, S.sun + M.y * 0.05, -1],
        expo: S.expo, lamp: S.lamp, haze: S.haze,
      };
      room?.render(s, (now - t0) / 1000);
    };
    const wake = () => { if (room && !raf && on && !dead) raf = requestAnimationFrame(frame); };

    const ctx = gsap.context(() => {
      const q = (s: string) => root.querySelectorAll(s);
      gsap.set(q('.room__word'), { '--st': 62 });
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.7,
          onUpdate: s => { root.dataset.tone = s.progress < 0.385 ? 'red' : s.progress < 0.87 ? 'dark' : 'paper'; },
        },
      });
      tl
        // 1. red room: the word opens up
        .fromTo(q('.room__word'), { '--st': 62, filter: 'blur(14px)' }, { '--st': 125, filter: 'blur(0px)', duration: 0.17, ease: 'power1.out' }, 0)
        .fromTo(q('.room__def1'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.05 }, 0.07)
        .to(q('.room__open'), { opacity: 0, duration: 0.04 }, 0.21)
        // 2. the story, a line at a time
        .fromTo(q('.room__story .w'), { opacity: 0.08 }, { opacity: 1, duration: 0.02, stagger: 0.0028 }, 0.2)
        .fromTo(q('.room__story'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.02 }, 0.2)
        .to(S, { z: 11.6, duration: 0.34 }, 0)
        // 3. the lamp dies
        .to(q('.room__story'), { autoAlpha: 0, duration: 0.025 }, 0.345)
        .to(S, { lamp: 0.12, duration: 0.012 }, 0.345).to(S, { lamp: 0.7, duration: 0.008 }, 0.36).to(S, { lamp: 0, duration: 0.02 }, 0.37)
        // 4. a crack of light climbs the wall, then crosses it
        .to(S, { up: 1, duration: 0.16, ease: 'power2.inOut' }, 0.4)
        .to(S, { v: 0.06, duration: 0.14 }, 0.42)
        .to(S, { side: 1, duration: 0.12, ease: 'power2.inOut' }, 0.52)
        .to(S, { b: 0.07, duration: 0.12 }, 0.52)
        .to(S, { v: 0.115, b: 0.115, duration: 0.14 }, 0.6)
        .to(S, { sun: 0.46, sx: 0.1, duration: 0.36 }, 0.42)
        .to(S, { z: 9.4, y: 1.35, look: 0.09, duration: 0.42 }, 0.4)
        .fromTo(q('.room__line'), { clipPath: 'inset(-30% 104% -30% -4%)' }, { clipPath: 'inset(-30% -6% -30% -4%)', duration: 0.05 }, 0.65)
        .to(q('.room__line'), { opacity: 0, duration: 0.03 }, 0.78)
        // 5. too much light for the film
        .to(S, { v: 0.9, b: 0.5, duration: 0.13, ease: 'power2.in' }, 0.77)
        .to(S, { expo: 26, haze: 2.4, duration: 0.13, ease: 'power3.in' }, 0.77)
        .to(q('.room__white'), { opacity: 1, duration: 0.05 }, 0.865)
        .to({}, { duration: 0.02 }, 0.98);
      ScrollTrigger.create({ trigger: root, start: 'top bottom+=20%', end: 'bottom top', onToggle: s => { on = s.isActive; wake(); } });
    }, root);

    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') { M.tx = (e.clientX / innerWidth) * 2 - 1; M.ty = (e.clientY / innerHeight) * 2 - 1; } };
    const drift = setInterval(() => { if (matchMedia('(hover: none)').matches) { const t = performance.now() / 1000; M.tx = Math.sin(t * 0.35) * 0.7; M.ty = Math.sin(t * 0.23) * 0.4; } }, 60);
    const lost = (e: Event) => { e.preventDefault(); dead = true; root.classList.add('no-gl'); };
    canvas.addEventListener('webglcontextlost', lost);
    window.addEventListener('pointermove', move, { passive: true });
    const ro = new ResizeObserver(layout);
    ro.observe(canvas);
    layout();

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      clearInterval(drift);
      canvas.removeEventListener('webglcontextlost', lost);
      window.removeEventListener('pointermove', move);
      ro.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <section className="room" ref={ref} data-tone="red">
      <div className="room__pin">
        <canvas className="room__canvas" aria-hidden="true" />
        {children}
        <div className="room__white" aria-hidden="true" />
      </div>
    </section>
  );
}
