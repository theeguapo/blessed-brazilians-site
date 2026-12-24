'use client';

/* One shared GSAP + Lenis setup for the whole site.
   The layout (MotionRoot) and the homepage (Motion) both use it, so there is only ever one smooth scroller. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import Lenis from 'lenis';

let registered = false;
export function setupGsap() {
  if (!registered && typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);
    // Phones: don't recalculate (and jump) when the address bar slides in and out while scrolling.
    ScrollTrigger.config({ ignoreMobileResize: true });
    registered = true;
  }
  return gsap;
}

export const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis: Lenis | null = null;
export function getLenis(): Lenis | null {
  if (typeof window === 'undefined' || prefersReduced()) return null;
  if (!lenis) {
    setupGsap();
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis?.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  return lenis;
}

/* Photos always stay in their real colors. These are the only filter states used:
   an overexposed flash that settles into the normal photo (same filter list so GSAP can blend them). */
export const FLASHED = 'brightness(1.75) contrast(0.8) blur(2px)';
export const NORMAL = 'brightness(1) contrast(1) blur(0px)';

export { gsap, ScrollTrigger, SplitText };
