import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { useReviews } from '../hooks/useReviews';
import { ApiError, sendReview } from '../lib/api';
import type { Review, ReviewErrors } from '../types';
import Pill from './Pill';
import { Avatar, StarInput, Stars } from './Stars';
import Toast from './Toast';

const EASE = [0.2, 0.7, 0.2, 1] as const;

/** scroll distance (in vh) the visitor travels for each card to fly behind the stack */
const STEP_VH = 60;
const NAV_PX = 64;
const MAX_DEPTH = 3;

/**
 * Where one card is for a given stack position `d` (= card index − scroll position).
 * d ≥ 0  → waiting behind the top card (smaller, lower, darker)
 * 0 > d > −1 → the top card flies out to the right, swaps layers half-way and slides to the back
 * d ≤ −1 → parked at the very back (invisible)
 */
function place(d: number, i: number, n: number) {
  if (d >= 0) {
    const k = Math.min(d, MAX_DEPTH);
    return { x: 0, y: k * 18, scale: 1 - k * 0.055, rotate: 0, bright: 1 - k * 0.16, z: n - i, opacity: d <= 2.5 ? 1 : Math.max(0, 1 - (d - 2.5) * 2) };
  }
  const k = Math.min(1, -d);
  const arc = Math.sin(Math.PI * k);
  return {
    x: 55 * arc,
    y: k * MAX_DEPTH * 18 - 14 * arc,
    scale: 1 - k * MAX_DEPTH * 0.055,
    rotate: 5 * arc,
    bright: 1 - k * MAX_DEPTH * 0.16,
    z: k < 0.5 ? n + 2 : 0,
    opacity: k < 0.75 ? 1 : Math.max(0, 1 - (k - 0.75) * 4),
  };
}

function StackCard({ r, i, nRef, progress }: { r: Review; i: number; nRef: { current: number }; progress: MotionValue<number> }) {
  const st = useTransform(progress, (p) => place(i - p * Math.max(0, nRef.current - 1), i, nRef.current));
  const x = useTransform(st, (s) => `${s.x}%`);
  const y = useTransform(st, (s) => s.y);
  const scale = useTransform(st, (s) => s.scale);
  const rotate = useTransform(st, (s) => s.rotate);
  const opacity = useTransform(st, (s) => s.opacity);
  const zIndex = useTransform(st, (s) => s.z);
  const filter = useTransform(st, (s) => `brightness(${s.bright})`);

  return (
    <motion.figure
      style={{
        x, y, scale, rotate, opacity, zIndex, filter,
        transformOrigin: '50% 100%',
        willChange: 'transform, opacity',
        // opaque on purpose: the cards behind must not shine through
        background: 'linear-gradient(135deg, color-mix(in srgb, var(--accent) 45%, #000) 0, #0d0a1c 70%)',
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
      }}
      className="glass absolute inset-0 flex flex-col overflow-hidden rounded-[2rem] p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,.8)] md:p-10"
    >
      <svg aria-hidden width="120" height="96" viewBox="0 0 48 38" className="pointer-events-none absolute -right-2 -top-2 text-accent/25" fill="currentColor">
        <path d="M0 38V23C0 10 7 2 19 0l2 5C14 7 11 11 11 17h9v21H0zm27 0V23C27 10 34 2 46 0l2 5c-7 2-10 6-10 12h9v21H27z" />
      </svg>
      <div className="relative">
        <Stars value={r.rating} size={22} />
        <blockquote className="mt-5 text-lg font-semibold leading-snug md:text-2xl">“{r.text}”</blockquote>
      </div>
      <figcaption className="relative mt-auto flex items-center gap-4 pt-6">
        <Avatar name={r.name} size={52} />
        <div className="min-w-0">
          <p className="truncate font-extrabold">{r.name}</p>
          <p className="truncate text-sm text-fg/70">{r.role}</p>
        </div>
        {r.project && (
          <span className="ml-auto hidden rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs font-semibold text-fg/80 sm:inline-block">
            {r.project}
          </span>
        )}
      </figcaption>
    </motion.figure>
  );
}

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function Reviews() {
  const reviews = useReviews();
  const [active, setActive] = useState(0);
  const [filter, setFilter] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [form, setForm] = useState({ name: '', role: '', text: '', website: '' });
  const [rating, setRating] = useState(0);
  const [errors, setErrors] = useState<ReviewErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [feedback, setFeedback] = useState('');
  const formRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => {
    const dist = [5, 4, 3, 2, 1].map((n) => ({ n, count: reviews.filter((r) => r.rating === n).length }));
    const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
    return { dist, avg, total: reviews.length };
  }, [reviews]);

  const visible = useMemo(() => (filter ? reviews.filter((r) => r.rating === filter) : reviews), [reviews, filter]);
  const n = visible.length;
  const nRef = useRef(n);
  nRef.current = n;

  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: [`start ${NAV_PX}px`, 'end end'] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });
  useMotionValueEvent(scrollYProgress, 'change', (p) => setActive(Math.min(n - 1, Math.max(0, Math.round(p * (n - 1))))));

  // changing the rating filter restarts the stack from its first card
  // (compare with the previous filter instead of a "first run" flag: React StrictMode runs effects
  //  twice on mount in dev, which used to scroll the page down to this section on every load)
  const prevFilter = useRef(filter);
  useEffect(() => {
    if (prevFilter.current === filter) return;
    prevFilter.current = filter;
    setActive(0);
    const el = trackRef.current;
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - NAV_PX, behavior: 'smooth' });
  }, [filter]);

  function jumpTo(i: number) {
    const el = trackRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - NAV_PX + i * (STEP_VH / 100) * window.innerHeight;
    window.scrollTo({ top, behavior: 'smooth' });
  }

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  function openForm() {
    setFormOpen(true);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      nameRef.current?.focus({ preventScroll: true });
    }, 420);
  }

  const set = (k: 'name' | 'role' | 'text' | 'website') => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (k === 'name' || k === 'text') setErrors((er) => (er[k] ? { ...er, [k]: undefined } : er));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === 'loading') return;
    const found: ReviewErrors = {};
    if (form.name.trim().length < 2) found.name = 'Enter your name.';
    if (rating < 1) found.rating = 'Choose a rating from 1 to 5 stars.';
    if (form.text.trim().length < 10) found.text = 'Write at least 10 characters.';
    setErrors(found);
    if (Object.keys(found).length) {
      setStatus('error');
      setFeedback('Fix the highlighted fields and send again.');
      return;
    }
    setStatus('loading');
    setFeedback('');
    try {
      const msg = await sendReview({ name: form.name.trim(), role: form.role.trim(), rating, text: form.text.trim(), website: form.website });
      setStatus('success');
      setFeedback(msg);
      setToast('Review sent');
      setForm({ name: '', role: '', text: '', website: '' });
      setRating(0);
    } catch (err) {
      const apiErr = err as ApiError;
      setStatus('error');
      setErrors(apiErr.fieldErrors ?? {});
      setFeedback(apiErr.message || 'Something went wrong. Please try again.');
    }
  }

  const fb = status === 'success' ? 'text-accent' : 'text-[#ff7a8a]';
  const maxCount = Math.max(1, ...stats.dist.map((d) => d.count));

  return (
    <section id="reviews" className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <h2 className="h2 text-center">What clients <span className="text-accent">say</span></h2>
        <p className="mx-auto mt-4 max-w-md text-center text-sm text-mute">
          Honest ratings from people I’ve built products with.
        </p>

        {/* scroll track: its height decides how long the stack stays pinned */}
        <div ref={trackRef} className="mt-10" style={{ height: `calc(100vh - ${NAV_PX}px + ${Math.max(0, n - 1) * STEP_VH}vh)` }}>
          <div className="sticky flex items-center" style={{ top: NAV_PX, height: `calc(100vh - ${NAV_PX}px)` }}>
            <div className="grid w-full items-center gap-6 lg:grid-cols-12 lg:gap-5">
              {/* ---------- rating summary (stays put) ---------- */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.7, ease: EASE }}
                className="glass rounded-[2rem] p-5 sm:p-6 lg:col-span-5 lg:p-8"
              >
                <div className="flex items-end gap-4 lg:gap-5">
                  <p className="text-6xl font-extrabold leading-none tracking-tight tabular-nums lg:text-7xl" aria-label={`Average rating ${stats.avg.toFixed(1)} out of 5`}>
                    {stats.avg.toFixed(1)}
                  </p>
                  <div className="pb-1.5">
                    <Stars value={stats.avg} size={20} />
                    <p className="mt-1.5 text-sm text-mute">{stats.total} client {stats.total === 1 ? 'review' : 'reviews'}</p>
                  </div>
                </div>

                {/* mobile: compact filter chips */}
                <div className="mt-4 flex flex-wrap gap-2 lg:hidden" aria-label="Filter reviews by rating">
                  {stats.dist.map(({ n: stars, count }) => (
                    <button key={stars} type="button" disabled={count === 0} aria-pressed={filter === stars}
                            onClick={() => setFilter(filter === stars ? null : stars)}
                            className={`rounded-full border px-3 py-1 text-xs font-bold tabular-nums transition-colors disabled:opacity-40 ${filter === stars ? 'border-accent bg-accent/20' : 'border-white/15'}`}>
                      {stars}★ · {count}
                    </button>
                  ))}
                </div>

                {/* desktop: rating bars */}
                <ul className="mt-8 hidden space-y-2 lg:block" aria-label="Filter reviews by rating">
                  {stats.dist.map(({ n: stars, count }) => {
                    const on = filter === stars;
                    return (
                      <li key={stars}>
                        <button
                          type="button"
                          disabled={count === 0}
                          aria-pressed={on}
                          aria-label={`${stars} star reviews: ${count}${on ? ', filter on' : ''}`}
                          onClick={() => setFilter(on ? null : stars)}
                          className={`group flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-sm transition-colors disabled:opacity-40 ${on ? 'bg-accent/15' : 'hover:bg-white/[0.04]'}`}
                        >
                          <span className="flex w-7 items-center gap-1 font-bold tabular-nums">
                            {stars}<svg width="12" height="12" viewBox="0 0 24 24" fill="#ffc15e" aria-hidden><path d="M12 2.6l2.9 6.1 6.7.9-4.9 4.6 1.2 6.6L12 17.6 6.1 20.8l1.2-6.6L2.4 9.6l6.7-.9z" /></svg>
                          </span>
                          <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                            <motion.span
                              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-accent to-[#ffc15e]"
                              initial={{ width: 0 }}
                              whileInView={{ width: `${(count / maxCount) * 100}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.9, delay: 0.15 + (5 - stars) * 0.08, ease: EASE }}
                            />
                          </span>
                          <span className="w-5 text-right tabular-nums text-mute group-hover:text-fg">{count}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-5 flex flex-wrap items-center gap-3 lg:mt-8">
                  <Pill fill onClick={openForm}>Write a review</Pill>
                  {filter && (
                    <button type="button" onClick={() => setFilter(null)} className="text-sm font-semibold text-mute underline-offset-4 transition-colors hover:text-fg hover:underline">
                      Show all reviews
                    </button>
                  )}
                </div>
              </motion.div>

              {/* ---------- the stack: every review in the same big-quote design ---------- */}
              <div className="lg:col-span-7">
                <div className="relative h-[19rem] sm:h-[23rem] lg:h-[27rem]" role="region" aria-label="Client reviews" aria-live="polite">
                  {visible.map((r, i) => (
                    <StackCard key={r.id} r={r} i={i} nRef={nRef} progress={progress} />
                  ))}
                </div>

                {n > 1 && (
                  <div className="mt-10 flex items-center justify-between gap-4 lg:mt-12">
                    <p className="text-sm font-bold tabular-nums text-mute" role="status">
                      <span className="text-fg">{String(active + 1).padStart(2, '0')}</span> / {String(n).padStart(2, '0')}
                    </p>
                    <div className="flex items-center gap-1.5">
                      {visible.map((r, i) => (
                        <button key={r.id} type="button" onClick={() => jumpTo(i)} aria-label={`Show review by ${r.name}`} aria-current={i === active}
                                className="grid h-5 place-items-center px-0.5">
                          <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === active ? 'w-7 bg-accent shadow-[0_0_10px_var(--glow)]' : 'w-1.5 bg-white/25 hover:bg-white/50'}`} />
                        </button>
                      ))}
                    </div>
                    <p className="hidden text-xs text-mute sm:block">Scroll ↓</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ---------- write a review ---------- */}
        <AnimatePresence initial={false}>
          {formOpen && (
            <motion.div
              key="review-form"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="overflow-hidden"
            >
              <div ref={formRef} className="px-1 pb-1 pt-10">
                <form onSubmit={onSubmit} noValidate className="glass relative mx-auto grid max-w-xl gap-4 rounded-[2rem] p-6 md:p-8" aria-labelledby="review-title">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 id="review-title" className="text-xl font-extrabold">Rate your experience</h3>
                      <p className="mt-1 text-sm text-mute">Reviews appear on the site after approval.</p>
                    </div>
                    <button type="button" onClick={() => setFormOpen(false)} aria-label="Close review form"
                            className="grid h-9 w-9 flex-none place-items-center rounded-full border border-white/15 transition-colors hover:border-accent hover:bg-accent/20">✕</button>
                  </div>

                  <div>
                    <StarInput value={rating} onChange={(n) => { setRating(n); setErrors((er) => (er.rating ? { ...er, rating: undefined } : er)); }}
                               invalid={!!errors.rating} describedBy={errors.rating ? 'err-rating' : undefined} />
                    {errors.rating && <p id="err-rating" className="mt-1.5 text-xs text-[#ff7a8a]">{errors.rating}</p>}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="sr-only" htmlFor="r-name">Your name</label>
                      <input id="r-name" ref={nameRef} className="fld" placeholder="Your name" autoComplete="name" value={form.name} onChange={set('name')}
                             aria-invalid={!!errors.name} aria-describedby={errors.name ? 'err-r-name' : undefined} />
                      {errors.name && <p id="err-r-name" className="mt-1.5 text-xs text-[#ff7a8a]">{errors.name}</p>}
                    </div>
                    <div>
                      <label className="sr-only" htmlFor="r-role">Role and company (optional)</label>
                      <input id="r-role" className="fld" placeholder="Role, company (optional)" autoComplete="organization-title" value={form.role} onChange={set('role')} />
                    </div>
                  </div>

                  <div>
                    <label className="sr-only" htmlFor="r-text">Your review</label>
                    <textarea id="r-text" rows={4} maxLength={600} className="fld" placeholder="What was it like working together?" value={form.text} onChange={set('text')}
                              aria-invalid={!!errors.text} aria-describedby={errors.text ? 'err-r-text' : undefined} />
                    <div className="mt-1.5 flex justify-between gap-3 text-xs">
                      <span id="err-r-text" className="text-[#ff7a8a]">{errors.text}</span>
                      <span className="ml-auto tabular-nums text-mute">{form.text.length}/600</span>
                    </div>
                  </div>

                  {/* honeypot */}
                  <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label htmlFor="r-website">Website</label>
                    <input id="r-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
                  </div>

                  <p className={`min-h-5 text-sm ${fb}`} role="status" aria-live="polite">{feedback}</p>
                  <Pill type="submit" fill disabled={status === 'loading'} className="justify-center" magnetic={false}>
                    {status === 'loading' ? (
                      <><span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />Sending…</>
                    ) : status === 'success' ? 'Send another review' : 'Send review'}
                  </Pill>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Toast message={toast} />
    </section>
  );
}
