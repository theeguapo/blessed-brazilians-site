/* The room: a bare concrete chapel with a slit cut in the far wall, and someone standing in front of it.
   Light is traced from the sun through the slit, so the beams, the floor patch and the long shadow all agree.
   The same shader also made the stand-in photos in public/img (different openings in the wall, different camera). */
import { getGL, program, screen, textureFrom } from './core';

const FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform vec2 uRes;
uniform float uTime, uFov, uExpo, uLamp, uMode, uBarY, uHaze, uGrain;
uniform vec3 uCam, uSun;
uniform vec2 uLook, uShift;
uniform vec4 uSlit;  // half width of upright, half height of bar, how far the upright has opened, how far the bar has opened
uniform vec4 uFigP;  // x, z, scale, on
uniform sampler2D uFig;
const float W = 3.5, H = 6.0, D = 15.0;

float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ return vn(p)*.5 + vn(p*2.13+7.)*.27 + vn(p*4.7+3.)*.15 + vn(p*11.3)*.08; }
float sm(float d, float b){ return smoothstep(b, -b, d); }

float bar(vec2 h, vec2 c, vec2 r, float b){ return sm(abs(h.x-c.x)-r.x, b) * sm(abs(h.y-c.y)-r.y, b); }
// What the sun sees: 1 where the wall is open
float open(vec2 h, float b){
  if (uMode < .5) {
    float lo = uBarY * (1. - uSlit.z), hi = uBarY + (H - uBarY) * uSlit.z;
    float v = sm(abs(h.x) - uSlit.x, b) * sm(h.y - hi, b) * sm(lo - h.y, b);
    float c = sm(abs(h.y - uBarY) - uSlit.y, b) * sm(abs(h.x) - W * uSlit.w, b);
    float k = min(1., uSlit.x / max(b, .001) * 1.6);  // keep energy as the edge softens
    return max(v * smoothstep(0., .04, uSlit.z), c * smoothstep(0., .04, uSlit.w)) * k;
  }
  if (uMode < 1.5) { // window with panes
    vec2 q = h - vec2(0., 2.9);
    float w = bar(q, vec2(0), vec2(1.15, 1.6), b);
    vec2 g = abs(fract(q / vec2(.766, 1.066) + .5) - .5) * vec2(.766, 1.066);
    return w * (1. - .95 * max(sm(g.x - .035, b), sm(g.y - .035, b)) );
  }
  if (uMode < 2.5) { // slats
    vec2 q = h - vec2(0., 2.8);
    float s = abs(fract(q.y / .34) - .5) * .34;
    return bar(q, vec2(0), vec2(2.2, 2.0), b) * sm(s - .075, b);
  }
  return bar(h, vec2(0., 1.6), vec2(.75, 1.75), b); // doorway
}
float fig(vec2 p){
  if (uFigP.w < .5) return 0.;
  vec2 q = vec2((p.x - uFigP.x) / uFigP.z, p.y / uFigP.z);
  vec2 t = vec2(q.x / 1.1 + .5, q.y / 2.0);
  if (t.x < 0. || t.x > 1. || t.y > 1. || t.y < 0.) return 0.;
  return texture(uFig, t).a;
}
float sunAt(vec3 p){
  float t = p.z / max(-uSun.z, .01);
  float l = open(p.xy + uSun.xy * t, .012 + p.z * .021);
  if (uFigP.w > .5 && p.z > uFigP.y) {
    float k = (p.z - uFigP.y) / max(-uSun.z, .01);
    vec2 q = p.xy + uSun.xy * k;
    if (q.y > 0.) l *= 1. - fig(q);
  }
  return l;
}
float concrete(vec2 p){
  float n = .72 + .36 * fbm(p * 1.3) + .12 * (fbm(p * 9.) - .5);
  vec2 cell = vec2(1.75, 1.2), q = p / cell, f = fract(q);
  vec2 e = min(f, 1. - f) * cell;
  n *= .9 + .16 * hash(floor(q));
  n *= 1. - .42 * smoothstep(.013, .003, min(e.x, e.y));
  vec2 hp = abs(abs(f - .5) - vec2(.27, .24)) * cell;
  n *= 1. - .6 * smoothstep(.034, .022, length(hp));
  return n;
}
void main(){
  vec2 s = (gl_FragCoord.xy - .5 * uRes) / uRes.y * 2. - uShift;
  vec3 ro = uCam, rd = normalize(vec3(s.x * uFov, s.y * uFov, -1.));
  float cy = cos(uLook.x), sy = sin(uLook.x), cp = cos(uLook.y), sp = sin(uLook.y);
  rd.yz = mat2(cp, sp, -sp, cp) * rd.yz;
  rd.xz = mat2(cy, sy, -sy, cy) * rd.xz;

  float tx = (rd.x > 0. ? W - ro.x : -W - ro.x) / rd.x;
  float ty = (rd.y > 0. ? H - ro.y : -ro.y) / rd.y;
  float tz = (rd.z < 0. ? -ro.z : D - ro.z) / rd.z;
  float t = min(tx, min(ty, tz));
  vec3 p = ro + rd * t, n; vec2 m;
  bool back = false, flr = false;
  if (t == tz) { n = vec3(0, 0, -sign(rd.z)); m = p.xy; back = rd.z < 0.; }
  else if (t == tx) { n = vec3(-sign(rd.x), 0, 0); m = p.zy + vec2(.4, 0.); }
  else { n = vec3(0, -sign(rd.y), 0); m = p.xz; flr = rd.y < 0.; }

  float alb = flr ? .62 + .3 * fbm(p.xz * vec2(1.1, .8)) : concrete(m);
  float area = uMode < .5 ? (uSlit.x * uSlit.z * 2. + uSlit.y * uSlit.w) : .55;
  float lift = min(1.6, area * 5.);

  // sun straight through the slit, plus light bounced off the lit floor
  float direct = sunAt(p + n * .002) * max(dot(n, uSun), 0.) * 7.5;
  float bounce = lift * (.018 + .11 * exp(-length((p - vec3(0., 0., 3.5)) * vec3(.55, .5, .28)))) * (.55 + .45 * max(0., dot(n, normalize(vec3(0., .2, 3.5) - p))));
  if (back) { // light scraping around the edges of the cut
    float dv = uMode < .5 ? min(max(abs(p.x) - uSlit.x, 0.) + (uSlit.z < .02 ? 9. : 0.), max(abs(p.y - uBarY) - uSlit.y, 0.) + (uSlit.w < .02 ? 9. : 0.)) : 1.;
    bounce += lift * .11 * exp(-dv * 2.6);
  }
  float c = alb * (direct + bounce);
  // polished floor mirrors the wall
  if (flr) {
    vec3 r = reflect(rd, n);
    r.x += (fbm(p.xz * 6.) - .5) * .02; r.y += (fbm(p.xz * 5. + 9.) - .5) * .022;
    float k = -p.z / min(r.z, -.01);
    vec3 q = p + r * k;
    float f = .06 + .75 * pow(1. - max(dot(-rd, n), 0.), 4.);
    float blk = 1.;
    if (uFigP.w > .5 && p.z > uFigP.y) { vec3 fq = p + r * ((p.z - uFigP.y) / max(-r.z, .01)); blk = 1. - fig(fq.xy); }
    if (abs(q.x) < W && q.y < H) c += open(q.xy, .03 + p.z * .012) * f * 3.4 * blk * (.6 + .5 * fbm(p.xz * 3.));
  }
  if (back) { // look out through the thickness of the wall
    float a = open(p.xy, .006);
    vec3 q = p + rd * (.32 / max(-rd.z, .1));
    float b = open(q.xy, .006);
    c = mix(c, mix(1.5, 9., b), a);
  }

  // the person
  float tEnd = t, a = 0.;
  if (uFigP.w > .5 && rd.z < 0. && ro.z > uFigP.y) {
    float tf = (uFigP.y - ro.z) / rd.z;
    if (tf < t + .05) { vec3 fp = ro + rd * tf; a = fig(fp.xy); if (a > .5) tEnd = tf; }
  }
  c = mix(c, .004 + .01 * lift * alb, a);

  // dust in the beams
  float j = hash(gl_FragCoord.xy + fract(uTime * 7.13) * 91.7), acc = 0.;
  const int N = 30;
  float dt = min(tEnd, 15.) / float(N);
  for (int i = 0; i < N; i++) {
    vec3 q = ro + rd * dt * (float(i) + j);
    if (q.z < 0.) break;
    float d = .75 + .5 * vn(q.xy * 1.3 + vec2(uTime * .06, q.z * .9 - uTime * .04));
    acc += sunAt(q) * d;
  }
  float ph = .35 + 1.5 * pow(max(dot(rd, uSun), 0.), 6.);
  c += acc * dt * ph * .115 * uHaze * (1. - a * .5);

  // bloom: the cut is far brighter than the room, so it spills into the lens
  if (uMode < .5 && rd.z < 0.) {
    vec2 g = (ro + rd * (-ro.z / rd.z)).xy;
    float hi = uBarY + (H - uBarY) * uSlit.z, lo = uBarY * (1. - uSlit.z);
    float gv = length(vec2(max(abs(g.x) - uSlit.x, 0.), max(max(g.y - hi, lo - g.y), 0.)));
    float gh = length(vec2(max(abs(g.x) - W * uSlit.w, 0.), max(abs(g.y - uBarY) - uSlit.y, 0.)));
    c += (exp(-gv * 2.6) + exp(-gv * 9.) * 1.6) * .16 * min(uSlit.x * 9., 1.5) * smoothstep(0., .1, uSlit.z) * (1. - a * .85);
    c += (exp(-gh * 2.6) + exp(-gh * 9.) * 1.6) * .16 * min(uSlit.y * 9., 1.5) * smoothstep(0., .1, uSlit.w) * (1. - a * .85);
  }
  vec3 col = vec3(c) * vec3(1.0, .995, .985);
  // safelight: one red lamp up in the corner
  if (uLamp > .001) {
    vec3 L = vec3(-2.3, 4.9, 4.2) - p; float dl = length(L); L /= dl;
    float r = alb * (max(dot(n, L), 0.) * 7. / (1. + dl * dl) + .035);
    if (flr) r += pow(max(dot(reflect(rd, n), L), 0.), 60.) * .5;
    r *= 1. - a * .93;
    float g = exp(-length(cross(rd, vec3(-2.3, 4.9, 4.2) - ro)) * 1.5) * .3;
    col += (r + g) * uLamp * vec3(1., .075, .03);
  }
  col = 1. - exp(-col * uExpo);
  col = pow(col, vec3(1. / 1.75));
  col = mix(col, col * col * (3. - 2. * col), .75);
  col += (hash(gl_FragCoord.xy * 1.31 + fract(uTime) * 53.) - .5) * uGrain * (1. - col * .6);
  o = vec4(col, 1.);
}`;

/** Someone in a hoodie, hands in the pocket, seen from behind. Drawn in metres. */
function figure(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 563; c.height = 1024;
  const g = c.getContext('2d')!;
  const S = 512;
  g.setTransform(S, 0, 0, -S, c.width / 2, c.height);
  g.filter = 'blur(1.2px)';
  g.fillStyle = '#000';
  const path = (d: string) => g.fill(new Path2D(d));
  // loose trousers stacking on the shoes, one leg carrying the weight
  path('M-.235 .86 C-.262 .66 -.285 .4 -.305 .13 C-.308 .08 -.29 .06 -.24 .058 L-.085 .055 C-.05 .056 -.04 .08 -.04 .11 C-.038 .24 -.03 .33 -.014 .43 C.006 .33 .022 .24 .034 .11 C.037 .08 .048 .056 .08 .055 L.215 .058 C.262 .06 .28 .08 .278 .13 C.268 .4 .255 .66 .236 .86 Z');
  path('M-.3 .1 C-.335 .05 -.33 0 -.285 0 L-.1 0 C-.06 0 -.055 .05 -.06 .1 Z M.06 .1 C.05 .05 .055 0 .095 0 L.27 0 C.318 0 .312 .05 .28 .1 Z');
  // hoodie: dropped shoulders, heavy sleeves folding in to the front pocket
  path('M-.08 1.55 C-.15 1.525 -.235 1.51 -.29 1.455 C-.345 1.395 -.366 1.29 -.39 1.17 C-.412 1.07 -.42 .985 -.388 .935 C-.36 .895 -.318 .89 -.284 .895 C-.292 .85 -.288 .8 -.268 .765 C-.12 .735 .12 .735 .262 .765 C.284 .8 .288 .85 .282 .893 C.316 .886 .362 .893 .39 .932 C.42 .98 .41 1.07 .39 1.168 C.364 1.29 .345 1.39 .296 1.45 C.24 1.505 .15 1.525 .08 1.55 Z');
  // hood up, its point falling a little to one side, chin down
  path('M-.15 1.47 C-.158 1.55 -.152 1.64 -.13 1.705 C-.104 1.775 -.05 1.812 .012 1.808 C.07 1.803 .115 1.765 .137 1.7 C.158 1.63 .16 1.55 .152 1.47 C.1 1.43 -.1 1.43 -.15 1.47 Z');
  return c;
}

export type RoomState = {
  cam: [number, number, number]; look: [number, number]; shift: [number, number]; fov: number; sun: [number, number, number];
  slit: [number, number, number, number]; barY: number; mode: number; fig: [number, number, number, number];
  expo: number; lamp: number; haze: number; grain: number;
};
export const ROOM: RoomState = {
  cam: [0, 1.55, 11.5], look: [0, 0.07], shift: [0, 0], fov: 0.62, sun: [0.1, 0.42, -1],
  slit: [0.11, 0.11, 1, 1], barY: 3.75, mode: 0, fig: [0, 4.6, 1, 1],
  expo: 1, lamp: 0, haze: 1, grain: 0.07,
};

export function createRoom(canvas: HTMLCanvasElement, attrs: WebGLContextAttributes = {}) {
  const gl = getGL(canvas, attrs);
  if (!gl) return null;
  const pr = program(gl, FRAG);
  const draw = screen(gl);
  const tex = textureFrom(gl, figure());
  return {
    render(s: RoomState, time: number) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      pr.use();
      const l = Math.hypot(...s.sun);
      gl.uniform2f(pr.u('uRes'), canvas.width, canvas.height);
      gl.uniform1f(pr.u('uTime'), time % 600);
      gl.uniform3f(pr.u('uCam'), ...s.cam);
      gl.uniform3f(pr.u('uSun'), s.sun[0] / l, s.sun[1] / l, s.sun[2] / l);
      gl.uniform2f(pr.u('uLook'), ...s.look);
      gl.uniform2f(pr.u('uShift'), ...s.shift);
      gl.uniform4f(pr.u('uSlit'), ...s.slit);
      gl.uniform4f(pr.u('uFigP'), ...s.fig);
      gl.uniform1f(pr.u('uFov'), s.fov);
      gl.uniform1f(pr.u('uExpo'), s.expo);
      gl.uniform1f(pr.u('uLamp'), s.lamp);
      gl.uniform1f(pr.u('uMode'), s.mode);
      gl.uniform1f(pr.u('uBarY'), s.barY);
      gl.uniform1f(pr.u('uHaze'), s.haze);
      gl.uniform1f(pr.u('uGrain'), s.grain);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(pr.u('uFig'), 0);
      draw();
    },
    dispose() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
