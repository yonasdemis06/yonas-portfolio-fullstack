import { useEffect, useState, type FormEvent } from 'react';
import { EMAIL } from '../data/content';
import { ApiError, sendContact } from '../lib/api';
import type { FieldErrors } from '../types';
import Pill from './Pill';
import Toast from './Toast';

type Status = 'idle' | 'loading' | 'success' | 'error';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(v: { name: string; email: string; message: string }): FieldErrors {
  const e: FieldErrors = {};
  if (v.name.trim().length < 2) e.name = 'Enter your name.';
  if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address.';
  if (v.message.trim().length < 10) e.message = 'Write at least 10 characters about your project.';
  return e;
}

export default function Contact() {
  const [toast, setToast] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = EMAIL;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setToast(`Copied ${EMAIL}`);
  }

  const set = (k: 'name' | 'email' | 'message' | 'website') => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (k !== 'website' && errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === 'loading') return;
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      setStatus('error');
      setFeedback('Fix the highlighted fields and send again.');
      return;
    }
    setStatus('loading');
    setFeedback('');
    try {
      const msg = await sendContact({ name: form.name.trim(), email: form.email.trim(), message: form.message.trim(), website: form.website });
      setStatus('success');
      setFeedback(msg);
      setToast('Message sent');
      setForm({ name: '', email: '', message: '', website: '' });
    } catch (err) {
      const apiErr = err as ApiError;
      setStatus('error');
      setErrors(apiErr.fieldErrors ?? {});
      setFeedback(apiErr.message || 'Something went wrong. Please try again.');
    }
  }

  const fb = status === 'success' ? 'text-accent' : 'text-[#ff7a8a]';

  return (
    <section id="contact" className="py-20 md:py-28">
      <div className="mx-auto max-w-5xl px-5 text-center">
        <h2 className="h2">Tell me about<br />your next project</h2>
        <div className="mt-8"><Pill onClick={copyEmail}>Copy email</Pill></div>

        <div className="mt-16 grid gap-10 text-sm md:grid-cols-3">
          <div>
            <h3 className="mb-3 font-bold text-accent">Email &amp; location</h3>
            <p>{EMAIL}</p>
            <p className="mt-3 text-mute">Addis Ababa, Ethiopia</p>
          </div>
          <div>
            <h3 className="mb-3 font-bold text-accent">Social media</h3>
            <ul className="space-y-2">
              {['LinkedIn', 'GitHub', 'X (Twitter)'].map((n) => (
                <li key={n}><a className="transition-colors hover:text-accent" href="#">{n} ↗</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-3 font-bold text-accent">Write me &amp; we’ll talk</h3>
            <ul className="space-y-2">
              {['Telegram', 'WhatsApp'].map((n) => (
                <li key={n}><a className="transition-colors hover:text-accent" href="#">{n} ↗</a></li>
              ))}
            </ul>
          </div>
        </div>

        <form onSubmit={onSubmit} noValidate className="glass mx-auto mt-16 grid max-w-xl gap-4 rounded-[2rem] p-6 text-left md:p-8">
          <div>
            <label className="sr-only" htmlFor="c-name">Your name</label>
            <input id="c-name" className="fld" placeholder="Your name" autoComplete="name" value={form.name} onChange={set('name')}
                   aria-invalid={!!errors.name} aria-describedby={errors.name ? 'err-name' : undefined} />
            {errors.name && <p id="err-name" className="mt-1.5 text-xs text-[#ff7a8a]">{errors.name}</p>}
          </div>
          <div>
            <label className="sr-only" htmlFor="c-email">Your email</label>
            <input id="c-email" type="email" className="fld" placeholder="Your email" autoComplete="email" value={form.email} onChange={set('email')}
                   aria-invalid={!!errors.email} aria-describedby={errors.email ? 'err-email' : undefined} />
            {errors.email && <p id="err-email" className="mt-1.5 text-xs text-[#ff7a8a]">{errors.email}</p>}
          </div>
          <div>
            <label className="sr-only" htmlFor="c-message">Project details</label>
            <textarea id="c-message" rows={4} className="fld" placeholder="What are you building?" value={form.message} onChange={set('message')}
                      aria-invalid={!!errors.message} aria-describedby={errors.message ? 'err-message' : undefined} />
            {errors.message && <p id="err-message" className="mt-1.5 text-xs text-[#ff7a8a]">{errors.message}</p>}
          </div>

          {/* honeypot: hidden from people and assistive tech, bots fill it in */}
          <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label htmlFor="c-website">Website</label>
            <input id="c-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
          </div>

          <p className={`min-h-5 text-sm ${fb}`} role="status" aria-live="polite">{feedback}</p>
          <Pill type="submit" fill disabled={status === 'loading'} className="justify-center" magnetic={false}>
            {status === 'loading' ? (
              <><span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />Sending…</>
            ) : status === 'success' ? 'Send another message' : 'Send message'}
          </Pill>
        </form>
      </div>
      <Toast message={toast} />
    </section>
  );
}
