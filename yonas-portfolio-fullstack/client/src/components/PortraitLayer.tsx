import { useLayoutEffect, useRef } from 'react';

const ASPECT = 900 / 1349; // portrait width / height

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smoother = (x: number) => x * x * x * (x * (x * 6 - 15) + 10); // smootherstep: zero slope at both ends
/** soft maximum: follows `a` when far above `b`, rests on `b`, with a rounded knee instead of a hard corner */
const smax = (a: number, b: number, k: number) => {
  const d = (a - b) / k;
  return d > 30 ? a : d < -30 ? b : b + k * Math.log1p(Math.exp(d));
};

interface Pose { top: number; x: number; sc: number; gl: number; s: number; H: number; W: number }

/**
 * Fixed portrait that glides from the hero into the empty left column of About:
 *  - follows the page, then rests just under the navbar (soft knee, no hard stop),
 *  - drifts sideways on an eased S-curve while shrinking slightly (progress is tied to scroll distance),
 *  - a touch of inertia smooths trackpad/wheel jitter,
 *  - hero text drifts up and fades as the portrait leaves,
 *  - never overlaps text, full opacity, and leaves together with the About section.
 * On phones the text is stacked below, so a mask trims the photo just above the heading.
 * With prefers-reduced-motion the pose is applied instantly and the hero text does not fade.
 */
export default function PortraitLayer() {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const pf = ref.current;
    const slot = document.getElementById('portrait-slot');
    const about = document.getElementById('about');
    const anchor = document.getElementById('about-anchor');
    const text = document.getElementById('about-text');
    const hero = document.getElementById('home');
    const nav = document.querySelector('header');
    if (!pf || !slot || !about || !anchor || !text || !hero) return;
    const glow = pf.querySelector<HTMLElement>('.portrait-glow');
    const fades = Array.from(document.querySelectorAll<HTMLElement>('[data-hero-fade]'));
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');

    let cur: Pose | null = null;
    let raf = 0;
    let last = 0;

    const goal = (): Pose => {
      const r = slot.getBoundingClientRect();
      const H = r.height;
      const W = Math.max(r.width, H * ASPECT);
      const wide = window.innerWidth >= 768;
      const rest = (nav?.getBoundingClientRect().height ?? 64) + 6;
      const ab = about.getBoundingClientRect();
      const ar = anchor.getBoundingClientRect();
      const s = smoother(clamp(window.scrollY / (H * 0.8)));
      const hx = r.left + r.width / 2;
      const tx = wide ? ar.left + ar.width / 2 : hx;
      let top = smax(r.top, rest, 12);
      top = -smax(-top, -(ab.bottom - H), 24);
      return { H, W, top, x: hx + (tx - hx) * s - W / 2, sc: 1 - 0.06 * s, gl: 1 - 0.3 * s, s };
    };

    const frame = (t: number) => {
      raf = 0;
      const g = goal();
      const dt = Math.min(64, t - last || 16);
      last = t;
      const k = rm.matches || !cur ? 1 : 1 - Math.exp(-dt / 110);
      if (!cur) cur = { ...g };
      cur.top += (g.top - cur.top) * k;
      cur.x += (g.x - cur.x) * k;
      cur.sc += (g.sc - cur.sc) * k;
      cur.gl += (g.gl - cur.gl) * k;
      cur.s += (g.s - cur.s) * k;
      cur.H = g.H;
      cur.W = g.W;

      pf.style.width = `${cur.W}px`;
      pf.style.height = `${cur.H}px`;
      pf.style.transform = `translate3d(${cur.x}px, ${cur.top}px, 0) scale(${cur.sc})`;
      if (glow) glow.style.opacity = String(cur.gl);

      // phones: trim the photo just above the heading so it never sits under text
      const wide = window.innerWidth >= 768;
      const tr = text.getBoundingClientRect();
      const cut = !wide && cur.s > 0.001 ? Math.max(0, cur.top + cur.H - (tr.top - 12)) * cur.s : 0;
      const mask = cut > 0
        ? `linear-gradient(to bottom, #000 calc(100% - ${cut + 48}px), transparent calc(100% - ${cut}px))`
        : 'none';
      pf.style.webkitMaskImage = mask;
      pf.style.maskImage = mask;

      // hero text drifts up and fades out as the portrait leaves
      const hp = rm.matches ? 0 : clamp(window.scrollY / (hero.offsetHeight * 0.5));
      fades.forEach((el) => {
        el.style.opacity = (1 - hp).toFixed(3);
        el.style.transform = `translateY(${(-hp * 36).toFixed(1)}px)`;
        el.style.pointerEvents = hp > 0.85 ? 'none' : '';
      });

      if (!rm.matches && (Math.abs(g.top - cur.top) > 0.15 || Math.abs(g.x - cur.x) > 0.15 || Math.abs(g.sc - cur.sc) > 0.0005)) {
        raf = requestAnimationFrame(frame);
      }
    };

    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const reset = () => { cur = null; kick(); };

    kick();
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', reset);
    window.addEventListener('load', reset);
    document.fonts?.ready.then(reset);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', reset);
      window.removeEventListener('load', reset);
    };
  }, []);

  return (
    <div ref={ref} className="portrait-layer">
      <div className="portrait-glow" aria-hidden />
      <img src="/assets/yonas-portrait.jpg" alt="Portrait of Yonas Demis" width={900} height={1349} fetchPriority="high" className="portrait" />
    </div>
  );
}
