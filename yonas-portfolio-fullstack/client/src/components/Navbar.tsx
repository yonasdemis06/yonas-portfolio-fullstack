import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { NAV_LINKS } from '../data/content';
import Pill from './Pill';

export default function Navbar() {
  const [active, setActive] = useState<string>('home');
  const [open, setOpen] = useState(false);

  // scroll-spy: the section crossing the middle of the viewport is "active"
  useEffect(() => {
    const ids = ['home', ...NAV_LINKS.map((l) => l.id)];
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-bg/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <a href="#home" className="text-lg font-extrabold tracking-tight" aria-label="Yonas Demis home">
          Yonas <span className="text-accent">Demis</span>
        </a>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {NAV_LINKS.map((l) => (
            <a key={l.id} href={`#${l.id}`} aria-current={active === l.id ? 'true' : undefined}
               className={`relative py-1 text-sm font-medium transition-colors ${active === l.id ? 'text-fg' : 'text-mute hover:text-fg'}`}>
              {l.label}
              {active === l.id && (
                <motion.span layoutId="nav-underline" className="absolute -bottom-0.5 left-0 right-0 h-0.5 rounded bg-accent shadow-[0_0_10px_var(--glow)]" />
              )}
            </a>
          ))}
          <Pill href="#contact" fill className="!py-2">Let’s talk</Pill>
        </nav>

        <button className="pill !px-4 !py-2 md:hidden" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="mobile-menu"
            key="drawer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
            className="overflow-hidden md:hidden"
          >
            <nav className="flex flex-col gap-1 px-5 pb-6 pt-2" aria-label="Mobile">
              {NAV_LINKS.map((l, i) => (
                <motion.a
                  key={l.id}
                  href={`#${l.id}`}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + i * 0.05 }}
                  className={`rounded-xl px-3 py-3 text-lg font-medium ${active === l.id ? 'bg-accent/10 text-accent' : 'text-fg'}`}
                >
                  {l.label}
                </motion.a>
              ))}
              <a href="#contact" onClick={() => setOpen(false)} className="pill pill-fill mt-3 justify-center">Let’s talk</a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
