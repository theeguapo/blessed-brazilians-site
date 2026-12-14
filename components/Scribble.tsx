import { scribblePaths, type Shape } from '@/lib/scribble';

type Props = { shape: Shape; seed: number; w: number; h: number; className?: string; stretch?: boolean };

// pathLength=1 lets CSS/GSAP draw any stroke by animating stroke-dashoffset from 1 to 0.
export default function Scribble({ shape, seed, w, h, className = '', stretch }: Props) {
  return (
    <svg
      className={`scribble ${className}`}
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio={stretch ? 'none' : undefined}
      aria-hidden="true"
    >
      {scribblePaths(shape, w, h, seed).map((d, i) => (
        <path key={i} d={d} pathLength={1} />
      ))}
    </svg>
  );
}
