import { useEffect, useRef } from 'react';

type Dot = { x: number; y: number; vx: number; vy: number; r: number };

const LINK_DIST = 160;   // px: dots closer than this get a line
const MAX_LINKS = 2;     // per dot – keeps the sparse "star-map" look
const SPEED = 0.6;       // px per frame – clearly visible drift

/**
 * Fixed full-screen canvas: softly drifting dots that connect to their
 * nearest neighbours with thin lines (constellation look).
 * Sits behind all content and never intercepts the pointer.
 */
export default function Constellation() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, dpr = 1, raf = 0;
    let dots: Dot[] = [];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(150, Math.max(45, (w * h) / 8000)));
      dots = Array.from({ length: count }, () => {
        const a = Math.random() * Math.PI * 2;
        const s = SPEED * (0.4 + Math.random() * 0.9);
        return { x: Math.random() * w, y: Math.random() * h, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 1.2 + Math.random() * 1 };
      });
      draw();
    }

    function step() {
      for (const d of dots) {
        d.x += d.vx; d.y += d.vy;
        if (d.x < -20) d.x = w + 20; else if (d.x > w + 20) d.x = -20;
        if (d.y < -20) d.y = h + 20; else if (d.y > h + 20) d.y = -20;
      }
    }

    function draw() {
      ctx!.clearRect(0, 0, w, h);
      const links = new Array<number>(dots.length).fill(0);
      ctx!.lineWidth = 1;
      for (let i = 0; i < dots.length; i++) {
        const a = dots[i]!;
        for (let j = i + 1; j < dots.length; j++) {
          if (links[i]! >= MAX_LINKS) break;
          const b = dots[j]!;
          if (links[j]! >= MAX_LINKS) continue;
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < LINK_DIST) {
            ctx!.strokeStyle = `rgba(190,180,235,${(1 - dist / LINK_DIST) * 0.5})`;
            ctx!.beginPath(); ctx!.moveTo(a.x, a.y); ctx!.lineTo(b.x, b.y); ctx!.stroke();
            links[i]!++; links[j]!++;
          }
        }
      }
      ctx!.fillStyle = 'rgba(215,208,255,.7)';
      for (const d of dots) {
        ctx!.beginPath(); ctx!.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx!.fill();
      }
    }

    function loop() {
      step(); draw();
      raf = requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener('resize', resize);
    if (!reduce) raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />;
}
