/* Blessed Brazilians homepage prototype
   GSAP + ScrollTrigger + Lenis, all vendored in /vendor so it runs offline. */

(() => {
  const html = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) html.classList.add('no-motion');

  /* ---------------- Design panel (fonts + accent), saved in localStorage ---------------- */
  const params = new URLSearchParams(location.search);
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('bb-design') || '{}'); } catch (e) {}
  const state = {
    fonts: params.get('fonts') || saved.fonts || '1',
    accent: params.get('accent') || saved.accent || 'none',
  };
  function applyDesign() {
    html.dataset.fonts = state.fonts;
    html.dataset.accent = state.accent;
    try { localStorage.setItem('bb-design', JSON.stringify(state)); } catch (e) {}
    document.querySelectorAll('[data-set-fonts]').forEach(b => b.classList.toggle('on', b.dataset.setFonts === state.fonts));
    document.querySelectorAll('[data-set-accent]').forEach(b => b.classList.toggle('on', b.dataset.setAccent === state.accent));
    if (window.ScrollTrigger) document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
  applyDesign();
  const panel = document.querySelector('[data-panel]');
  const panelBody = panel.querySelector('.panel__body');
  panel.querySelector('.panel__toggle').addEventListener('click', e => {
    const open = panelBody.hidden;
    panelBody.hidden = !open;
    e.currentTarget.setAttribute('aria-expanded', String(open));
  });
  panel.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.setFonts) { state.fonts = b.dataset.setFonts; applyDesign(); }
    if (b.dataset.setAccent) { state.accent = b.dataset.setAccent; applyDesign(); }
  });

  /* ---------------- Products (real names from the current Wix site) ----------------
     Notes and verse refs are GUESSES to show the "hidden meaning" idea. */
  const products = [
    { name: 'Blessed Varsity Jacket', price: '$60.00', img: 'p-varsity', note: 'team before the jersey.', tag: 'Capítulo 01' },
    { name: 'Skate Cool Blessed Oversized Hoodie', price: '$44.99', img: 'p-hoodie', note: 'Sl 23. walk anyway.' },
    { name: 'Church Drip', price: '$24.99', img: 'p-churchdrip', note: 'sunday best, monday too.', tag: 'Capítulo 01' },
    { name: 'Polo Choice BB', price: '$31.99', img: 'p-polo', note: 'Js 24:15. we chose.' },
    { name: 'Blessed Beanie', price: '$25.99', img: 'p-beanie', note: 'warm heads, warm hearts.' },
    { name: 'Blessed Basic Long Sleeve', price: '$29.99', img: 'p-longsleeve', note: 'the basics never left.' },
    { name: 'Heavens Kingdom', price: '$24.99', img: 'p-heavens', note: 'Mt 6:33.' },
    { name: 'Essential Heavyweight Cotton Shorts', price: '$22.22', img: 'p-shorts', note: 'corona summers.' },
  ];
  const grid = document.querySelector('[data-products]');
  grid.innerHTML = products.map((p, i) => `
    <article class="card" tabindex="0">
      <a href="#shop" class="card__media" aria-label="${p.name}">
        ${p.tag ? `<span class="card__tag mono">${p.tag}</span>` : ''}
        <img src="img/${p.img}.jpg" alt="Placeholder: ${p.name}" loading="lazy" />
        <img class="alt" src="img/${p.img}-b.jpg" alt="" loading="lazy" />
        <svg class="scribble card__circle" data-shape="ellipse" data-seed="${20 + i}" viewBox="0 0 120 120"></svg>
        <span class="card__note hand">${p.note}</span>
      </a>
      <div class="card__info"><span>${p.name}</span><span>${p.price}</span></div>
    </article>`).join('');
  // Tap to reveal the note on touch screens
  grid.addEventListener('click', e => {
    const card = e.target.closest('.card');
    if (!card || !matchMedia('(hover: none)').matches) return;
    if (!card.classList.contains('is-open')) { e.preventDefault(); grid.querySelectorAll('.is-open').forEach(c => c.classList.remove('is-open')); card.classList.add('is-open'); }
  });

  /* ---------------- Hand-drawn scribbles ("Escrito") ----------------
     Generated wobbly paths. In the real site these become SVGs traced from scanned handwriting. */
  function rng(seed) { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }
  function smooth(pts) {
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      d += ` Q${pts[i][0].toFixed(1)},${pts[i][1].toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
    }
    const l = pts[pts.length - 1];
    return d + ` L${l[0].toFixed(1)},${l[1].toFixed(1)}`;
  }
  function buildScribble(svg) {
    const [, , w, h] = svg.getAttribute('viewBox').split(' ').map(Number);
    const r = rng(Number(svg.dataset.seed || 1));
    const shape = svg.dataset.shape;
    const paths = [];
    if (shape === 'ellipse') {
      const cx = w / 2, cy = h / 2, turns = 1.18, n = 34, a0 = -2.2 + r() * .4;
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n, a = a0 + t * Math.PI * 2 * turns;
        const k = 1 + (r() - .5) * .06 + t * .05;
        pts.push([cx + Math.cos(a) * (w / 2 - 6) * k, cy + Math.sin(a) * (h / 2 - 6) * k * (1 - t * .06)]);
      }
      paths.push(smooth(pts));
    } else if (shape === 'underline') {
      const pts = [];
      for (let i = 0; i <= 12; i++) pts.push([10 + (w - 20) * i / 12, h * .45 + Math.sin(i * .9) * 3 + (r() - .5) * 5 - i * .8]);
      paths.push(smooth(pts));
      const back = [];
      for (let i = 0; i <= 6; i++) back.push([w * .82 - (w * .55) * i / 6, h * .72 + (r() - .5) * 4 + i * .6]);
      paths.push(smooth(back));
    } else if (shape === 'arrow') {
      const pts = [[8, 12], [50, 8 + r() * 6], [100, 30], [138, 66]];
      paths.push(smooth(pts));
      paths.push(`M118,70 L140,68 L136,46`);
    }
    svg.innerHTML = paths.map(d => `<path d="${d}"/>`).join('');
    svg.querySelectorAll('path').forEach(p => {
      const len = Math.ceil(p.getTotalLength());
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = reduce ? 0 : len;
      p.style.setProperty('--len', len);
    });
  }
  document.querySelectorAll('svg.scribble').forEach(buildScribble);
  // Card circles are drawn by CSS on hover, so reset them to hidden via the CSS var
  document.querySelectorAll('.card__circle path').forEach(p => (p.style.strokeDashoffset = ''));

  /* ---------------- Clocks: Queens + São Paulo ---------------- */
  function tick() {
    document.querySelectorAll('.clock').forEach(c => {
      const t = new Intl.DateTimeFormat('en-US', { timeZone: c.dataset.tz, hour: 'numeric', minute: '2-digit' }).format(new Date());
      c.textContent = `${c.dataset.label} ${t}`;
    });
  }
  tick(); setInterval(tick, 15000);

  /* ---------------- Countdown (placeholder date) ---------------- */
  const cd = document.querySelector('[data-drop]');
  const target = new Date(cd.dataset.drop).getTime();
  function countdown() {
    let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const k in v) cd.querySelector(`[data-u="${k}"]`).textContent = String(v[k]).padStart(2, '0');
  }
  countdown(); setInterval(countdown, 1000);

  /* ---------------- Signup forms (prototype: nothing is sent) ---------------- */
  document.querySelectorAll('[data-signup]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    f.querySelector('.signup__done').hidden = false;
    f.querySelector('input').value = '';
  }));

  /* ---------------- Mobile menu ---------------- */
  const burger = document.querySelector('.nav__burger');
  const menu = document.getElementById('mobile-menu');
  burger.addEventListener('click', () => {
    const open = menu.hidden;
    menu.hidden = !open;
    burger.textContent = open ? 'Close' : 'Menu';
    burger.setAttribute('aria-expanded', String(open));
  });
  menu.addEventListener('click', e => { if (e.target.tagName === 'A') burger.click(); });

  /* ---------------- Split statement into words ---------------- */
  const statement = document.querySelector('[data-words]');
  [...statement.childNodes].forEach(node => {
    if (node.nodeType === 3) {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) frag.append(' ');
        else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.append(s); }
      });
      node.replaceWith(frag);
    } else if (node.nodeType === 1) node.classList.add('w');
  });

  /* ---------------- No motion: show everything and stop ---------------- */
  if (reduce || !window.gsap) {
    document.querySelector('.loader').remove();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* Smooth scroll */
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const el = document.querySelector(a.getAttribute('href'));
    if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: 0, duration: 1.4 }); }
  }));

  const draw = (svg, opts = {}) => gsap.to(svg.querySelectorAll('path'), { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut', stagger: 0.25, ...opts });
  const write = (el, opts = {}) => gsap.to(el, { clipPath: 'inset(-20% -5% -20% -4%)', duration: 1.1, ease: 'power2.inOut', ...opts });

  /* Loader → hero intro */
  lenis.stop();
  const loader = document.querySelector('.loader');
  const count = { v: 0 };
  const intro = gsap.timeline({ onComplete: () => { loader.remove(); lenis.start(); } });
  intro
    .to(count, { v: 100, duration: 1.3, ease: 'power1.inOut', onUpdate: () => (loader.querySelector('.loader__count').textContent = String(Math.round(count.v)).padStart(3, '0')) }, 0)
    .add(draw(loader.querySelector('.scribble'), { duration: 1.1 }), 0.1)
    .to(loader, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, 1.5)
    .from('.hero__media img', { scale: 1.35, duration: 1.6, ease: 'expo.out' }, 1.7)
    .add(write(document.querySelector('.hero h1'), { duration: 1.2 }), 2.0)
    .add(draw(document.querySelector('.hero__underline')), 2.9)
    .add(write(document.querySelector('.hero__note'), { duration: 0.7 }), 3.4)
    .from('.nav, .hero__foot', { opacity: 0, duration: 0.8 }, 2.2);

  /* Hero: photo frames in and title lifts as you scroll away */
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to('.hero__media', { clipPath: 'inset(8% 5% 0% 5%)', ease: 'none' }, 0)
    .to('.hero__media img', { yPercent: 12, ease: 'none' }, 0)
    .to('.hero__title', { yPercent: -60, opacity: 0, ease: 'none' }, 0);

  /* Marquee: reacts to scroll speed and direction */
  const marquee = gsap.to('.marquee__inner', { xPercent: -50, repeat: -1, duration: 24, ease: 'none' });
  let dir = 1;
  lenis.on('scroll', ({ velocity }) => {
    if (velocity) dir = velocity > 0 ? 1 : -1;
    gsap.to(marquee, { timeScale: dir * (1 + Math.min(Math.abs(velocity) * 0.25, 5)), duration: 0.4, overwrite: true });
  });

  /* Statement: words light up, circle and arrow draw with scroll */
  gsap.to('.statement__text .w', {
    opacity: 1, stagger: 0.08, ease: 'none',
    scrollTrigger: { trigger: '.statement__text', start: 'top 80%', end: 'bottom 45%', scrub: true },
  });
  gsap.to('.circled .scribble path', {
    strokeDashoffset: 0, ease: 'none',
    scrollTrigger: { trigger: '.circled', start: 'top 70%', end: 'top 40%', scrub: true },
  });
  ScrollTrigger.create({
    trigger: '.statement__aside', start: 'top 80%', once: true,
    onEnter: () => { write(document.querySelector('.statement__aside')); draw(document.querySelector('.arrow'), { delay: 0.6 }); },
  });

  /* Every other hand-written title writes itself when it enters */
  document.querySelectorAll('[data-write]').forEach(el => {
    if (el.closest('.hero') || el.classList.contains('statement__aside')) return;
    ScrollTrigger.create({ trigger: el.closest('section') || el, start: 'top 65%', once: true, onEnter: () => write(el, { delay: 0.15 }) });
  });

  /* Drop: pinned horizontal lookbook on desktop */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 769px)', () => {
    const track = document.querySelector('.drop__track');
    const dist = () => track.scrollWidth - window.innerWidth;
    gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.drop__pin', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 },
    });
    gsap.utils.toArray('.look img').forEach(img => gsap.fromTo(img, { scale: 1.12 }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: '.drop__pin', start: 'top top', end: () => '+=' + dist(), scrub: true },
    }));
  });

  /* Countdown digits slide up once */
  gsap.from('.countdown__nums span', { yPercent: 60, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: '.drop__info', start: 'top 80%' } });

  /* Product cards rise in batches */
  gsap.set('.card', { y: 50, opacity: 0 });
  ScrollTrigger.batch('.card', {
    start: 'top 90%',
    onEnter: b => gsap.to(b, { y: 0, opacity: 1, stagger: 0.09, duration: 1, ease: 'expo.out' }),
  });

  /* Story: polaroids drift at different speeds */
  [['.p1', -60, -4], ['.p2', -140, 8], ['.p3', -20, -3]].forEach(([s, y, rot]) =>
    gsap.to(s, { y, rotate: rot, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom top', scrub: true } }));

  /* Footer wordmark rises from below */
  gsap.from('.footer__word span', {
    yPercent: 100, stagger: 0.12, ease: 'none',
    scrollTrigger: { trigger: '.footer__word', start: 'top bottom', end: 'bottom bottom', scrub: true },
  });

  document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
