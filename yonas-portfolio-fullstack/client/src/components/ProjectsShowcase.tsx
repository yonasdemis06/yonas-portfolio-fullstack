import { useRef, useState } from 'react';
import {
  AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform,
  type MotionValue,
} from 'framer-motion';
import { useProjects } from '../hooks/useProjects';
import type { Project } from '../types';
import SiteMedia from './SiteMedia';

const EASE = [0.2, 0.7, 0.2, 1] as const;
const NAV_H = 64; // matches the h-16 sticky Navbar
const pad = (n: number) => String(n).padStart(2, '0');

/* ---------- left: browser-style frame with screenshot (gradient mock until the image exists) ---------- */
function Frame({ project, rel, animate = true }: { project: Project; rel: number; animate?: boolean }) {
  // rel: <0 already passed, 0 active, >0 upcoming → drives crossfade + slide direction (works scrolling up too)
  const active = rel === 0;
  return (
    <motion.figure
      aria-hidden={!active}
      initial={false}
      animate={{ opacity: active ? 1 : 0, y: rel < 0 ? -28 : rel > 0 ? 28 : 0, scale: active ? 1 : rel < 0 ? 0.95 : 1.06 }}
      transition={animate ? { duration: 0.85, ease: EASE } : { duration: 0 }}
      className="absolute inset-x-[2%] inset-y-0 my-auto aspect-[16/10] max-h-full md:aspect-[4/3] overflow-hidden rounded-[1.4rem] border border-white/15 bg-card shadow-[0_30px_70px_-25px_var(--glow)] will-change-transform"
      style={{ originY: 0.5 }}
    >
      <div className="absolute inset-x-0 top-0 z-[3] flex h-7 items-center gap-1.5 border-b border-white/10 bg-bg/60 px-3 backdrop-blur-md">
        <b className="h-2 w-2 rounded-full bg-white/25" /><b className="h-2 w-2 rounded-full bg-white/25" /><b className="h-2 w-2 rounded-full bg-white/25" />
      </div>
      <SiteMedia project={project} active={active} />
    </motion.figure>
  );
}

/* ---------- right: details card ---------- */
function Card({ project, rel, animate = true }: { project: Project; rel: number; animate?: boolean }) {
  const active = rel === 0;
  return (
    <motion.article
      aria-hidden={!active}
      initial={false}
      animate={{ opacity: active ? 1 : 0, y: rel < 0 ? -26 : rel > 0 ? 26 : 0 }}
      transition={animate ? { duration: 0.6, ease: EASE } : { duration: 0 }}
      style={{ pointerEvents: active ? 'auto' : 'none', visibility: active ? 'visible' : 'hidden' }}
      className="glass col-start-1 row-start-1 flex max-h-full flex-col overflow-auto rounded-[1.6rem] p-5 [scrollbar-width:thin] md:p-7"
    >
      <p className="text-[.7rem] font-bold uppercase tracking-[.18em] text-accent">{project.category}</p>
      <h3 className="mt-3 text-[1.7rem] font-extrabold leading-none tracking-[-0.035em] md:text-[clamp(2rem,3.6vw,3.1rem)]">{project.name}</h3>
      <p className="mt-3 text-[.8rem] leading-relaxed text-mute md:mt-4 md:text-sm">{project.description}</p>

      <ul className="mt-4 grid gap-2.5 md:mt-5">
        {project.features.map((f) => (
          <li key={f.title} className="flex items-start gap-3 text-[.8rem] leading-snug">
            <span aria-hidden className="grid h-6 w-6 flex-none place-items-center rounded-full border border-accent/35 bg-accent/15 text-[.7rem] font-bold text-accent">↗</span>
            <div><b className="block font-bold">{f.title}</b><span className="text-[.74rem] text-mute">{f.text}</span></div>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-wrap gap-2">
        {project.tech.map((t) => (
          <span key={t} className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[.7rem] text-mute">{t}</span>
        ))}
      </div>
      <div className="mt-5 flex gap-5 text-[.82rem] font-bold">
        <a href={project.demo} target="_blank" rel="noreferrer" tabIndex={active ? 0 : -1} className="transition-colors hover:text-accent">Live demo ↗</a>
        {project.github !== '#' && <a href={project.github} tabIndex={active ? 0 : -1} className="transition-colors hover:text-accent">GitHub ↗</a>}
      </div>
    </motion.article>
  );
}

/* ---------- bottom tab: progress line bound to this project's scroll segment ---------- */
function Tab({ project, index, total, progress, active, onClick }: {
  project: Project; index: number; total: number; progress: MotionValue<number>; active: boolean; onClick: () => void;
}) {
  const fill = useTransform(progress, [index / total, (index + 1) / total], [0, 1], { clamp: true });
  return (
    <button
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`relative flex min-h-[44px] flex-col items-start gap-0.5 overflow-hidden rounded-xl px-2 pb-2 pt-3.5 text-left text-[.62rem] font-medium transition-colors md:flex-row md:items-center md:gap-2 md:px-4 md:pb-2.5 md:pt-4 md:text-[.78rem] ${active ? 'bg-accent/15 text-fg' : 'text-mute hover:text-fg'}`}
    >
      <span aria-hidden className="absolute inset-x-2 top-1.5 h-0.5 overflow-hidden rounded bg-white/10">
        <motion.span style={{ scaleX: fill }} className="block h-full origin-left bg-accent shadow-[0_0_10px_var(--glow)]" />
      </span>
      <em className="text-[.62rem] not-italic opacity-60">{pad(index + 1)}</em>
      {project.tab}
    </button>
  );
}

/* ---------- pinned scroll-driven showcase ---------- */
function Pinned({ projects }: { projects: Project[] }) {
  const n = projects.length;
  const wrapRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  // 0 → 1 while the stage is pinned (starts when section top reaches the bottom of the navbar)
  const { scrollYProgress } = useScroll({ target: wrapRef, offset: ['start 64px', 'end end'] /* 64px = NAV_H */ });
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const next = Math.min(n - 1, Math.max(0, Math.floor(p * n)));
    setActive((cur) => (cur === next ? cur : next));
  });

  const goTo = (i: number) => {
    const wrap = wrapRef.current, stage = stageRef.current;
    if (!wrap || !stage) return;
    const top = wrap.getBoundingClientRect().top + window.scrollY;
    const travel = wrap.offsetHeight - stage.offsetHeight;
    window.scrollTo({ top: top - NAV_H + (travel * (i + 0.5)) / n, behavior: 'smooth' });
  };

  return (
    // tall scroll track; nothing above the sticky stage has overflow:hidden, so sticky works
    <section id="projects" ref={wrapRef} aria-label="Featured projects" className="relative z-[3]" style={{ height: `${n * 100}svh` }}>
      <div ref={stageRef} className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col overflow-clip bg-[radial-gradient(60%_50%_at_50%_0%,rgba(124,92,255,.08),transparent_70%)] py-3 md:py-4">
        {/* header */}
        <div className="mx-auto w-full max-w-6xl px-5">
          <div className="flex items-center justify-between text-[.7rem] font-medium uppercase tracking-[.18em] text-mute">
            <span>02 / Selected work</span>
            <span className="flex items-center gap-1 font-bold tracking-[.1em] text-fg" aria-live="polite">
              <span className="relative inline-block h-[1.1em] w-[2ch] overflow-hidden text-right">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span key={active} initial={{ y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-100%', opacity: 0 }}
                               transition={{ duration: 0.4, ease: EASE }} className="absolute inset-0">{pad(active + 1)}</motion.span>
                </AnimatePresence>
              </span>
              <span className="text-mute">/ {pad(n)}</span>
            </span>
          </div>
          <h2 className="mt-2 hidden text-[clamp(1.3rem,2.6vw,2rem)] font-extrabold leading-none tracking-[-0.03em] md:block">
            I build <span className="text-accent">real products</span>
          </h2>
        </div>

        {/* split stage */}
        <div className="mx-auto grid min-h-0 w-full max-w-6xl flex-1 grid-cols-1 grid-rows-[minmax(0,34%)_minmax(0,1fr)] items-center gap-3 px-5 py-2 md:grid-cols-[1.05fr_1fr] md:grid-rows-1 md:gap-8 md:py-3">
          <div className="relative grid h-full max-h-[30rem] place-items-center">
            <div aria-hidden className="absolute aspect-square w-3/4 rounded-full opacity-75 blur-[40px]" style={{ background: 'radial-gradient(circle, var(--glow), transparent 68%)' }} />
            {projects.map((p, i) => <Frame key={p.id} project={p} rel={i - active} />)}
          </div>
          <div className="grid max-h-full min-h-0">
            {projects.map((p, i) => <Card key={p.id} project={p} rel={i - active} />)}
          </div>
        </div>

        {/* bottom: progress tabs */}
        <div className="mx-auto w-full max-w-6xl px-5">
          <div role="tablist" aria-label="Projects" className="glass grid gap-1 rounded-2xl p-1" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
            {projects.map((p, i) => (
              <Tab key={p.id} project={p} index={i} total={n} progress={scrollYProgress} active={i === active} onClick={() => goTo(i)} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- reduced motion: no pinning, no scroll hijack – projects simply stack ---------- */
function Static({ projects }: { projects: Project[] }) {
  return (
    <section id="projects" aria-label="Featured projects" className="py-20">
      <div className="mx-auto max-w-6xl px-5">
        <h2 className="h2">I build <span className="text-accent">real products</span></h2>
        <div className="mt-12 space-y-16">
          {projects.map((p) => (
            <div key={p.id} className="grid items-center gap-6 md:grid-cols-[1.05fr_1fr] md:gap-10">
              <div className="relative h-56 md:h-80"><Frame project={p} rel={0} animate={false} /></div>
              <div className="grid"><Card project={p} rel={0} animate={false} /></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function ProjectsShowcase() {
  const projects = useProjects();
  const reduce = useReducedMotion();
  return reduce ? <Static projects={projects} /> : <Pinned projects={projects} />;
}
