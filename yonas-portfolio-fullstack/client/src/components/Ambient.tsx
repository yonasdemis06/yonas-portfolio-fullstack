import { motion, useReducedMotion } from 'framer-motion';

const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;

const blobs = [
  { c: 'rgba(124,92,255,.30)', s: 640, l: '-8%', t: '-6%', ax: [0, 90, -40, 0], ay: [0, 60, 110, 0], d: 26 },
  { c: 'rgba(80,60,200,.22)', s: 560, l: '62%', t: '18%', ax: [0, -110, 40, 0], ay: [0, 80, -60, 0], d: 32 },
  { c: 'rgba(170,120,255,.16)', s: 520, l: '22%', t: '68%', ax: [0, 70, -90, 0], ay: [0, -70, 30, 0], d: 38 },
];

/** Fixed ambient layer: slowly drifting mesh blobs + fine film grain. Never intercepts the pointer. */
export default function Ambient() {
  const reduce = useReducedMotion();
  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        {blobs.map((b, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{ width: b.s, height: b.s, left: b.l, top: b.t, background: `radial-gradient(circle, ${b.c}, transparent 68%)`, filter: 'blur(60px)' }}
            animate={reduce ? undefined : { x: b.ax, y: b.ay }}
            transition={{ duration: b.d, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </div>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[55] opacity-[0.06] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
    </>
  );
}
