// Hand-drawn "Escrito" strokes. Deterministic (seeded) so server and client render the same paths.
// In the finished site these can be swapped for SVGs traced from scanned handwriting.
export type Shape = 'ellipse' | 'underline' | 'arrow';

function rng(seed: number) {
  let s = seed * 9301 + 49297;
  return () => (s = (s * 9301 + 49297) % 233280) / 233280;
}

function smooth(pts: number[][]) {
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    d += ` Q${pts[i][0].toFixed(1)},${pts[i][1].toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
  }
  const l = pts[pts.length - 1];
  return d + ` L${l[0].toFixed(1)},${l[1].toFixed(1)}`;
}

export function scribblePaths(shape: Shape, w: number, h: number, seed: number): string[] {
  const r = rng(seed);
  if (shape === 'ellipse') {
    const cx = w / 2, cy = h / 2, turns = 1.18, n = 34, a0 = -2.2 + r() * 0.4;
    const pts: number[][] = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = a0 + t * Math.PI * 2 * turns;
      const k = 1 + (r() - 0.5) * 0.06 + t * 0.05;
      pts.push([cx + Math.cos(a) * (w / 2 - 6) * k, cy + Math.sin(a) * (h / 2 - 6) * k * (1 - t * 0.06)]);
    }
    return [smooth(pts)];
  }
  if (shape === 'underline') {
    const a: number[][] = [];
    for (let i = 0; i <= 12; i++) a.push([10 + ((w - 20) * i) / 12, h * 0.45 + Math.sin(i * 0.9) * 3 + (r() - 0.5) * 5 - i * 0.8]);
    const b: number[][] = [];
    for (let i = 0; i <= 6; i++) b.push([w * 0.82 - (w * 0.55 * i) / 6, h * 0.72 + (r() - 0.5) * 4 + i * 0.6]);
    return [smooth(a), smooth(b)];
  }
  return [smooth([[8, 12], [50, 8 + r() * 6], [100, 30], [138, 66]]), 'M118,70 L140,68 L136,46'];
}
