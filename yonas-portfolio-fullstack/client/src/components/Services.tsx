import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SERVICES } from '../data/content';

export default function Services() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id="offer" className="py-20 md:py-28">
      <div className="mx-auto max-w-5xl px-5">
        <h2 className="h2 text-center">What I <span className="text-accent">offer</span></h2>
        <div className="mt-12 grid items-start gap-5 md:grid-cols-2">
          {SERVICES.map((s, i) => {
            const isOpen = open === i;
            return (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.7, delay: (i % 2) * 0.08, ease: [0.2, 0.7, 0.2, 1] }}
                className="glass overflow-hidden rounded-[2rem] p-8"
                style={{ background: 'linear-gradient(135deg, color-mix(in srgb, var(--accent) 55%, #000) 0, rgba(13,10,28,.7) 70%)' }}
              >
                <h3 className="text-2xl font-extrabold">{s.title}</h3>
                <p className="mt-2 text-sm text-fg/80">{s.summary}</p>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`service-${i}`}
                      key="detail"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pt-3 text-sm leading-relaxed text-fg/80">{s.detail}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  aria-controls={`service-${i}`}
                  aria-label={`${isOpen ? 'Hide' : 'Show'} details for ${s.title}`}
                  className="mt-5 grid h-9 w-9 place-items-center rounded-full border border-white/15 transition-colors hover:border-accent hover:bg-accent/20"
                >
                  <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.3 }} className="inline-block">⌄</motion.span>
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
