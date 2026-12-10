import { motion, useReducedMotion } from 'framer-motion';
import { SPECIALTIES } from '../data/content';
import { useTypewriter } from '../hooks/useTypewriter';
import Magnetic from './Magnetic';
import Pill from './Pill';

const EASE = [0.2, 0.7, 0.2, 1] as const;
const container = { hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } } };
const item = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } } };

const SOCIALS = [
  { label: 'GitHub', text: 'GH', href: '#' },
  { label: 'LinkedIn', text: 'in', href: '#' },
  { label: 'X (Twitter)', text: 'X', href: '#' },
];

export default function Hero() {
  const reduce = useReducedMotion();
  const specialty = useTypewriter(SPECIALTIES, !reduce);
  return (
    <section id="home" className="relative z-[2] overflow-hidden">
      <motion.div
        variants={container}
        initial={reduce ? false : 'hidden'}
        animate="show"
        className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-6xl items-end gap-6 px-5 pt-12 md:grid-cols-3 md:pt-20"
      >
        {/* left column */}
        <div data-hero-fade className="order-2 pb-10 md:order-1 md:pb-24">
          <motion.p variants={item} className="text-lg font-medium text-accent">Hello, I’m</motion.p>
          <motion.h1 variants={item} className="mt-1 text-5xl font-extrabold leading-[1.02] tracking-tight lg:text-6xl">
            Yonas<br />Demis
          </motion.h1>
          <motion.p variants={item} className="mt-5 max-w-xs text-sm leading-relaxed text-mute">
            I build fast, scalable web applications, from pixel-clean interfaces to the APIs behind them.
          </motion.p>
          <motion.div variants={item} className="mt-6 flex gap-3">
            {SOCIALS.map((s) => (
              <Magnetic key={s.label} strength={0.45}>
                <a href={s.href} aria-label={s.label}
                   className="glass grid h-11 w-11 place-items-center rounded-full text-xs font-bold transition-shadow hover:shadow-glow">
                  {s.text}
                </a>
              </Magnetic>
            ))}
          </motion.div>
        </div>

        {/* center: empty slot – the fixed <PortraitLayer/> tracks this box */}
        <div id="portrait-slot" className="portrait-slot order-1 md:order-2" aria-hidden />

        {/* right column */}
        <div data-hero-fade className="order-3 pb-14 md:pb-24">
          <motion.p variants={item} className="text-lg font-medium text-accent">Full-Stack</motion.p>
          <motion.p variants={item} className="text-4xl font-extrabold leading-tight tracking-tight lg:text-5xl">Web Developer</motion.p>
          <motion.p variants={item} className="mt-1 text-sm font-semibold text-mute">&amp; AI Solutions Partner</motion.p>
          <motion.p variants={item} className="mt-3 text-sm text-mute" aria-live="off">
            Specialising in{' '}
            <span className="font-bold text-fg">
              {specialty}
              <span aria-hidden className="ml-0.5 animate-blink text-accent">|</span>
            </span>
          </motion.p>
          <motion.div variants={item} className="mt-7 flex flex-wrap gap-3">
            <Pill href="#projects" fill>View projects</Pill>
            <Pill href="#contact">Contact me</Pill>
          </motion.div>
          <motion.a variants={item} href="#" className="mt-6 inline-block text-xs text-mute transition-colors hover:text-accent">
            Download résumé ↓
          </motion.a>
        </div>
      </motion.div>
    </section>
  );
}
