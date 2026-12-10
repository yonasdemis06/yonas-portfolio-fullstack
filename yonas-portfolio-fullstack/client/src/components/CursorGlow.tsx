import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

/** Smooth cursor-following glow orb + precise dot. Grows over links and buttons. Hidden on touch / reduced motion. */
export default function CursorGlow() {
  const reduce = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [hot, setHot] = useState(false);
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const gx = useSpring(x, { stiffness: 70, damping: 18, mass: 0.8 });
  const gy = useSpring(y, { stiffness: 70, damping: 18, mass: 0.8 });
  const dx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.3 });
  const dy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.3 });

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reduce || !fine) { setEnabled(false); return; }
    setEnabled(true);
    const move = (e: PointerEvent) => { x.set(e.clientX); y.set(e.clientY); };
    const over = (e: PointerEvent) => setHot(!!(e.target as Element | null)?.closest?.('a,button,input,textarea,[role="tab"]'));
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerover', over, { passive: true });
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerover', over); };
  }, [reduce, x, y]);

  if (!enabled) return null;
  return (
    <>
      <motion.div aria-hidden style={{ x: gx, y: gy }} className="pointer-events-none fixed left-0 top-0 z-[60] h-0 w-0">
        <div
          className="absolute -left-[170px] -top-[170px] h-[340px] w-[340px] rounded-full transition-transform duration-500"
          style={{ background: 'radial-gradient(circle, rgba(124,92,255,.28), transparent 65%)', transform: `scale(${hot ? 1.35 : 1})` }}
        />
      </motion.div>
      <motion.div aria-hidden style={{ x: dx, y: dy }} className="pointer-events-none fixed left-0 top-0 z-[80] h-0 w-0">
        <div
          className="absolute rounded-full border border-accent/70 transition-all duration-200"
          style={{ width: hot ? 34 : 8, height: hot ? 34 : 8, left: hot ? -17 : -4, top: hot ? -17 : -4, background: hot ? 'rgba(139,108,255,.12)' : 'var(--accent)' }}
        />
      </motion.div>
    </>
  );
}
