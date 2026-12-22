/* The tray: a print lying in developer under a red safelight.
   Two passes: a small water simulation (which also remembers how developed each spot is), then the picture. */
import { getGL, program, screen, textureFrom } from './core';

const SIM = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D uPrev;
uniform vec2 uPx; uniform float uAspect, uDt, uBase;
uniform vec4 uHand;   // pointer now, pointer before
uniform vec2 uPush;   // strength, radius
uniform vec4 uDrop;   // x, y, radius, strength
float seg(vec2 p, vec2 a, vec2 b){ vec2 d = b - a; float h = clamp(dot(p - a, d) / max(dot(d, d), 1e-6), 0., 1.); return length(p - a - d * h); }
void main(){
  vec4 c = texture(uPrev, uv);
  float n = texture(uPrev, uv + vec2(0, uPx.y)).r, s = texture(uPrev, uv - vec2(0, uPx.y)).r;
  float e = texture(uPrev, uv + vec2(uPx.x, 0)).r, w = texture(uPrev, uv - vec2(uPx.x, 0)).r;
  float v = c.g + ((n + s + e + w) * .25 - c.r) * 1.7;
  v *= .986;
  float h = (c.r + v) * .997;
  vec2 q = vec2(uv.x * uAspect, uv.y);
  float d = seg(q, vec2(uHand.x * uAspect, uHand.y), vec2(uHand.z * uAspect, uHand.w));
  float g = exp(-d * d / (uPush.y * uPush.y));
  h -= g * uPush.x;
  float dd = length(q - vec2(uDrop.x * uAspect, uDrop.y));
  h -= exp(-dd * dd / (uDrop.z * uDrop.z)) * uDrop.w;
  // chemistry: time does most of it, moving the liquid does the rest
  float dev = c.b + uDt * (uBase + min(abs(v) * 9., .55) + exp(-d * d / (uPush.y * uPush.y * 9.)) * min(uPush.x * 22., 1.6));
  o = vec4(clamp(h, -2., 2.), clamp(v, -2., 2.), min(dev, 1.3), 1.);
}`;

const VIEW = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D uSim, uPrint;
uniform vec2 uRes, uPx, uPaper;
uniform float uTime, uLift, uWhite, uPower, uAng;
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float swell(vec2 q){ return sin(q.x * 3.1 + uTime * .7 + sin(q.y * 2.3 - uTime * .4)) * .5 + sin(q.y * 4.3 - uTime * .9 + q.x * 1.7) * .35 + vn(q * 3. + uTime * .25) * .8; }
void main(){
  float asp = uRes.x / uRes.y;
  vec2 q = (uv - .5) * vec2(asp, 1.);
  float h = texture(uSim, uv).r;
  float hx = texture(uSim, uv + vec2(uPx.x, 0)).r - texture(uSim, uv - vec2(uPx.x, 0)).r;
  float hy = texture(uSim, uv + vec2(0, uPx.y)).r - texture(uSim, uv - vec2(0, uPx.y)).r;
  float lap = (texture(uSim, uv + vec2(uPx.x, 0)).r + texture(uSim, uv - vec2(uPx.x, 0)).r + texture(uSim, uv + vec2(0, uPx.y)).r + texture(uSim, uv - vec2(0, uPx.y)).r) * .25 - h;
  float s0 = swell(q), e = .02;
  vec2 sw = vec2(swell(q + vec2(e, 0)) - s0, swell(q + vec2(0, e)) - s0) / e;
  vec2 g = vec2(hx, hy) * 5. + sw * .022;
  float wet = 1. - smoothstep(.0, .55, uLift);   // out of the liquid as it is lifted

  // paper: drifts a little, bends with the water, rises when you scroll
  vec2 c = vec2(sin(uTime * .31) * .006, cos(uTime * .27) * .006 + uLift * 1.25);
  float a = uAng + sin(uTime * .21) * .006 - uLift * .05;
  vec2 pq = rot(-a) * (q - c + g * .05 * (.25 + .75 * wet));
  vec2 pu = pq / (uPaper * 2.) + .5;
  vec2 ed = uPaper - abs(pq);
  float inside = smoothstep(0., 1.6 / uRes.y, min(ed.x, ed.y));

  // shadow under the paper
  vec2 sq = abs(rot(-a) * (q - c + vec2(.012, .02) * (1. + uLift * 6.))) - uPaper;
  float sh = 1. - smoothstep(-.03, .05 + uLift * .1, max(sq.x, sq.y));

  // tray floor
  float base = .034 + .02 * vn(q * vec2(2., 60.)) ;
  float lampD = length(q - vec2(-asp * .28, .42));
  float lamp = 1.15 / (1. + lampD * lampD * 1.15);
  vec3 floorC = vec3(base) * (1. - sh * .75);

  // print
  vec3 t = texture(uPrint, pu).rgb;
  vec2 b = rot(a) * ((pu - .5) * uPaper * 2.) / vec2(asp, 1.) + .5;
  float dev = texture(uSim, b).b;
  float L = t.r, D = 1. - L;
  float chroma = smoothstep(.12, .4, t.r - t.b);
  float uneven = (vn(pu * vec2(9., 7.)) - .5) * .22 + (vn(pu * 31.) - .5) * .07;
  // shadows arrive first, highlights last
  float k = smoothstep((1. - D) * .55, (1. - D) * .55 + .5, dev * (1. + uneven));
  float kk = mix(k, 1., chroma);
  float dens = D * k;
  float paperRed = .93 * (1. - dens * .985);
  vec3 paperWhite = .95 * (1. - (1. - t) * kk * .985);

  float caustic = clamp(1. - lap * 16. , .55, 2.2);
  caustic = mix(1., caustic * (1. + (sw.x + sw.y) * .045), wet);

  vec3 red = vec3(1., .085, .035);
  vec3 under = mix(floorC.r * red * 1.5, paperRed * red * vec3(1.,1.,1.) , inside) * lamp * caustic;
  vec3 white = mix(floorC * 1.6, paperWhite, inside) * (1.12 - lampD * .22) * mix(1., caustic, .7);

  // surface glints
  vec3 n = normalize(vec3(-g * 3.2, 1.));
  vec3 ld = normalize(vec3(-asp * .28 - q.x, .5 - q.y, .55));
  float sp = pow(max(dot(n, normalize(ld + vec3(0, 0, 1))), 0.), 260.) * .9;
  float bar = smoothstep(.985, .998, dot(n, normalize(vec3(-.16 - q.x * .25, .2 - q.y * .3, 1.))));
  float gl = (sp + bar * .1) * wet;
  under += gl * vec3(1., .3, .2) * .8;
  white += gl * .8;

  vec3 col = mix(under * uPower, white, uWhite);
  float vig = smoothstep(1.25, .25, length(q / vec2(asp, 1.)) * 1.35);
  col *= mix(.45, 1., vig);
  col = pow(max(col, 0.), vec3(.86));
  col += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * .055 * vec3(1., .5, .45);
  o = vec4(col, 1.);
}`;

export type Tray = ReturnType<typeof createTray>;

export function createTray(canvas: HTMLCanvasElement) {
  const gl = getGL(canvas);
  if (!gl) return null;
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null;
  const sim = program(gl, SIM), view = program(gl, VIEW), draw = screen(gl);
  let sw = 0, sh = 0, cur = 0;
  let tex: WebGLTexture[] = [], fbo: WebGLFramebuffer[] = [];
  let print: WebGLTexture | null = null;
  const hand = { x: -2, y: -2, px: -2, py: -2, push: 0 };
  const drops: Array<[number, number, number, number]> = [];

  const alloc = () => {
    const asp = canvas.width / canvas.height;
    const base = 230;
    const nw = Math.round(asp > 1 ? base * asp : base), nh = Math.round(asp > 1 ? base : base / asp);
    if (nw === sw && nh === sh) return;
    sw = nw; sh = nh;
    tex.forEach(t => gl.deleteTexture(t)); fbo.forEach(f => gl.deleteFramebuffer(f));
    tex = []; fbo = [];
    for (let i = 0; i < 2; i++) {
      const t = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, sw, sh, 0, gl.RGBA, gl.HALF_FLOAT, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      const f = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      tex.push(t); fbo.push(f);
    }
    cur = 0;
  };

  const step = (dt: number, base: number) => {
    const next = 1 - cur;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo[next]);
    gl.viewport(0, 0, sw, sh);
    sim.use();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[cur]);
    gl.uniform1i(sim.u('uPrev'), 0);
    gl.uniform2f(sim.u('uPx'), 1 / sw, 1 / sh);
    gl.uniform1f(sim.u('uAspect'), sw / sh);
    gl.uniform1f(sim.u('uDt'), dt);
    gl.uniform1f(sim.u('uBase'), base);
    gl.uniform4f(sim.u('uHand'), hand.x, hand.y, hand.px, hand.py);
    gl.uniform2f(sim.u('uPush'), hand.push, 0.02);
    const d = drops.shift() ?? [0, 0, 0.01, 0];
    gl.uniform4f(sim.u('uDrop'), ...(d as [number, number, number, number]));
    draw();
    cur = next;
    hand.px = hand.x; hand.py = hand.y; hand.push *= 0.6;
  };

  return {
    resize: alloc,
    setPrint(c: HTMLCanvasElement) { print = textureFrom(gl, c, print ?? undefined); },
    /** Stir: position in 0..1 with y up, strength from pointer speed. */
    stir(x: number, y: number, strength: number) {
      if (hand.x < -1) { hand.px = x; hand.py = y; } else { hand.px = hand.x; hand.py = hand.y; }
      hand.x = x; hand.y = y; hand.push = Math.max(hand.push, strength);
    },
    drop(x: number, y: number, r = 0.03, s = 0.25) { if (drops.length < 6) drops.push([x, y, r, s]); },
    render(o: { time: number; dt: number; base: number; lift: number; white: number; power: number; paper: [number, number]; angle: number }) {
      if (!sw) alloc();
      if (!print) return;
      step(o.dt / 2, o.base); step(o.dt / 2, o.base);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      view.use();
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[cur]);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, print);
      gl.uniform1i(view.u('uSim'), 0); gl.uniform1i(view.u('uPrint'), 1);
      gl.uniform2f(view.u('uRes'), canvas.width, canvas.height);
      gl.uniform2f(view.u('uPx'), 1 / sw, 1 / sh);
      gl.uniform2f(view.u('uPaper'), ...o.paper);
      gl.uniform1f(view.u('uTime'), o.time % 900);
      gl.uniform1f(view.u('uLift'), o.lift);
      gl.uniform1f(view.u('uWhite'), o.white);
      gl.uniform1f(view.u('uPower'), o.power);
      gl.uniform1f(view.u('uAng'), o.angle);
      draw();
    },
    dispose() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}

/** Lays out the print itself: white border, photo, title left as bare paper, and a red pencil note on the border.
    Red pencil can't be seen under red light, so the note only shows when the white light comes on. */
export function composePrint(img: HTMLImageElement | null, w: number, h: number, fonts: { display: string; hand: string }, lines: string[], note: string) {
  const c = document.createElement('canvas');
  c.width = Math.round(w); c.height = Math.round(h);
  const g = c.getContext('2d')!;
  const m = Math.min(w, h) * 0.035, foot = Math.min(w, h) * 0.085;
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  const iw = w - m * 2, ih = h - m - foot;
  g.save();
  g.beginPath(); g.rect(m, m, iw, ih); g.clip();
  g.fillStyle = '#111'; g.fillRect(m, m, iw, ih);
  if (img?.naturalWidth) {
    const k = Math.max(iw / img.naturalWidth, ih / img.naturalHeight);
    const dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    g.filter = 'grayscale(1)';
    // keep the subject (right of centre) in frame on tall screens
    g.drawImage(img, m + (iw - dw) * (iw < ih ? 0.6 : 0.5), m + (ih - dh) * 0.4, dw, dh);
    g.filter = 'none';
  }
  const burn = g.createLinearGradient(0, m + ih * 0.35, 0, m + ih);
  burn.addColorStop(0, 'rgba(6,6,6,0)'); burn.addColorStop(0.6, 'rgba(6,6,6,.82)'); burn.addColorStop(1, 'rgba(6,6,6,.95)');
  g.fillStyle = burn; g.fillRect(m, m, iw, ih);
  g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
  const pad = m * 0.9;
  const setFont = (px: number) => { g.font = `extra-condensed 800 ${px}px ${fonts.display}`; };
  // Fit the title to the picture, measuring at the real size (browsers round condensed widths differently)
  let size = 100;
  for (let i = 0; i < 4; i++) {
    setFont(size);
    const widest = Math.max(...lines.map(l => g.measureText(l).width));
    size = Math.min((size * (iw - pad * 2)) / widest, (ih * 0.62) / (lines.length * 0.86));
  }
  setFont(size);
  lines.forEach((l, i) => g.fillText(l, m + pad - size * 0.03, m + ih - pad - (lines.length - 1 - i) * size * 0.84));
  g.restore();
  g.save();
  g.fillStyle = '#ff2a12';
  g.font = `400 ${foot * 0.62}px ${fonts.hand}`;
  g.translate(w - m * 1.4, h - foot * 0.3); g.rotate(-0.012); g.textAlign = 'right';
  g.fillText(note, 0, 0);
  g.restore();
  return c;
}
