import { useRef, useState, type KeyboardEvent } from 'react';

const STAR = 'M12 2.6l2.9 6.1 6.7.9-4.9 4.6 1.2 6.6L12 17.6 6.1 20.8l1.2-6.6L2.4 9.6l6.7-.9z';

function Row({ size, className }: { size: number; className: string }) {
  return (
    <span className={`flex w-max ${className}`} aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className="flex-none">
          <path d={STAR} />
        </svg>
      ))}
    </span>
  );
}

/** Read-only stars. Supports fractions (4.8 fills 96%). */
export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  const pct = (Math.max(0, Math.min(5, value)) / 5) * 100;
  return (
    <span role="img" aria-label={`${value.toFixed(1)} out of 5 stars`} className="relative inline-flex flex-none" style={{ width: size * 5, height: size }}>
      <Row size={size} className="absolute inset-0 text-white/15" />
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${pct}%` }}>
        <Row size={size} className="text-[#ffc15e] drop-shadow-[0_0_6px_rgba(255,193,94,.45)]" />
      </span>
    </span>
  );
}

const WORDS = ['Poor', 'Fair', 'Good', 'Great', 'Excellent'];

/** Radio-group star picker: hover preview, arrow keys, Home/End. */
export function StarInput({ value, onChange, invalid, describedBy }: { value: number; onChange: (n: number) => void; invalid?: boolean; describedBy?: string }) {
  const [hover, setHover] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const shown = hover || value;

  function onKey(e: KeyboardEvent, n: number) {
    let next = n;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = Math.min(5, n + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = Math.max(1, n - 1);
    else if (e.key === 'Home') next = 1;
    else if (e.key === 'End') next = 5;
    else return;
    e.preventDefault();
    onChange(next);
    refs.current[next - 1]?.focus();
  }

  return (
    <div className="flex items-center gap-4">
      <div role="radiogroup" aria-label="Rating" aria-invalid={invalid} aria-describedby={describedBy} className="flex" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            ref={(el) => { refs.current[n - 1] = el; }}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? 's' : ''}, ${WORDS[n - 1]}`}
            tabIndex={value === n || (value === 0 && n === 1) ? 0 : -1}
            onClick={() => onChange(n)}
            onMouseEnter={() => setHover(n)}
            onKeyDown={(e) => onKey(e, n)}
            className={`rounded-lg p-1 transition-transform duration-150 hover:scale-110 active:scale-95 ${n <= shown ? 'text-[#ffc15e] drop-shadow-[0_0_8px_rgba(255,193,94,.5)]' : 'text-white/20'}`}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={STAR} /></svg>
          </button>
        ))}
      </div>
      <span className="min-w-[5.5rem] text-sm font-semibold text-mute" aria-hidden>{shown ? WORDS[shown - 1] : 'Tap to rate'}</span>
    </div>
  );
}

/** Initials avatar with a stable purple-to-pink gradient per name. */
export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
  const hue = 245 + (h % 90); // violet → magenta, stays inside the site's palette
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');
  return (
    <span
      aria-hidden
      className="grid flex-none place-items-center rounded-full font-extrabold text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.25)]"
      style={{ width: size, height: size, fontSize: size * 0.36, background: `linear-gradient(135deg, hsl(${hue} 78% 62%), hsl(${(hue + 40) % 360} 70% 38%))` }}
    >
      {initials}
    </span>
  );
}
