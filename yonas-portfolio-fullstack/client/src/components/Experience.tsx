import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { TIMELINES } from '../data/content';

type Tab = keyof typeof TIMELINES;
const TABS: { id: Tab; label: string }[] = [
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
];

export default function Experience() {
  const [tab, setTab] = useState<Tab>('experience');
  return (
    <section id="experience" className="py-16">
      <div className="mx-auto max-w-4xl px-5">
        <div className="flex justify-center">
          <div role="tablist" aria-label="Experience or education" className="glass inline-flex rounded-full p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={tab === t.id}
                aria-controls="timeline-panel"
                onClick={() => setTab(t.id)}
                className={`relative rounded-full px-5 py-2 text-sm font-bold transition-colors ${tab === t.id ? 'text-accent' : 'text-mute hover:text-fg'}`}
              >
                {tab === t.id && (
                  <motion.span layoutId="exp-indicator" transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                               className="absolute inset-0 rounded-full bg-card shadow-[0_0_20px_-6px_var(--glow)]" />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div id="timeline-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
              className="space-y-12"
            >
              {TIMELINES[tab].map((r) => (
                <div key={r.role} className="relative grid gap-3 border-l-2 border-white/10 pl-8 md:grid-cols-2 md:gap-10">
                  <span aria-hidden className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full bg-accent shadow-[0_0_14px_var(--glow)]" />
                  <div>
                    <h3 className="text-2xl font-extrabold leading-tight">{r.role}</h3>
                    <p className="mt-1 text-sm text-accent">{r.place}</p>
                    <p className="mt-2 font-bold">{r.period}</p>
                  </div>
                  <p className="text-sm leading-relaxed text-mute">{r.text}</p>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
