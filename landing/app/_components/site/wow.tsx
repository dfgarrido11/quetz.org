'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Current local time in Zacapa (America/Guatemala), rendered only after mount. */
export function ZacapaClock({ label }: { label: string }) {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('de-DE', { timeZone: 'America/Guatemala', hour: '2-digit', minute: '2-digit' });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 20_000);
    return () => window.clearInterval(id);
  }, []);
  if (!now) return null;
  return (
    <p className="mt-2 flex items-center gap-2 border-t border-ink/10 pt-2 text-xs text-ink-soft">
      <span className="relative flex h-2 w-2" aria-hidden>
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-moss/60 motion-reduce:animate-none" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-moss" />
      </span>
      {label} <span className="font-semibold tabular-nums text-ink">{now}</span>
    </p>
  );
}

/** Reveals its child with a soft clip-path wipe the first time it scrolls into view. */
export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal-wipe ${inView ? 'is-in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/**
 * A seedling in the corner that grows into a tree as the visitor scrolls the
 * page: stem first, then leaves, then the crown. Decorative only.
 */
export function GrowingTree() {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setP(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const stem = Math.min(1, p / 0.55);
  const leaf = (start: number) => Math.min(1, Math.max(0, (p - start) / 0.12));
  const crown = Math.min(1, Math.max(0, (p - 0.6) / 0.35));
  const STEM_LEN = 70;

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-30 hidden h-[118px] w-[92px] md:block" aria-hidden>
      <svg viewBox="0 0 92 118" className="h-full w-full overflow-visible">
        {/* soil */}
        <ellipse cx="46" cy="110" rx="30" ry="5" fill="#B85A24" opacity="0.22" />
        <path d="M22 109 Q46 101 70 109" stroke="#97461A" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.55" />
        {/* crown */}
        <g style={{ transform: `scale(${0.2 + crown * 0.8})`, transformOrigin: '46px 46px', opacity: crown, transition: 'opacity .2s' }}>
          <circle cx="46" cy="40" r="24" fill="#2F5D3A" />
          <circle cx="30" cy="50" r="15" fill="#3B6E46" />
          <circle cx="62" cy="50" r="15" fill="#3B6E46" />
          <circle cx="46" cy="28" r="14" fill="#4A7F54" />
        </g>
        {/* stem */}
        <path
          d="M46 108 C46 92 44 80 46 66 C48 54 46 46 46 38"
          stroke="#5B3A22"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={STEM_LEN + 8}
          strokeDashoffset={(STEM_LEN + 8) * (1 - stem)}
        />
        {/* leaves */}
        <path d="M46 92 C36 88 30 80 32 74 C40 76 45 84 46 92Z" fill="#6E9B5B" style={{ transform: `scale(${leaf(0.12)})`, transformOrigin: '46px 92px' }} />
        <path d="M46 80 C56 76 62 68 60 62 C52 64 47 72 46 80Z" fill="#6E9B5B" style={{ transform: `scale(${leaf(0.26)})`, transformOrigin: '46px 80px' }} />
        <path d="M46 66 C37 62 33 54 35 49 C42 51 46 58 46 66Z" fill="#7FAA69" style={{ transform: `scale(${leaf(0.4)})`, transformOrigin: '46px 66px' }} />
      </svg>
    </div>
  );
}

/** Mobile-only bottom bar with the main action, shown once the hero is scrolled past. */
export function MobileCta({ label, sub, onClick, hidden }: { label: string; sub: string; onClick: () => void; hidden?: boolean }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const nearEnd = window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 420;
      setShow(window.scrollY > window.innerHeight * 0.9 && !nearEnd);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const visible = show && !hidden;
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-paper/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md transition-transform duration-300 md:hidden ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
      aria-hidden={!visible}
    >
      <button type="button" onClick={onClick} tabIndex={visible ? 0 : -1} className="btn-primary w-full text-base">
        {label}
        <span className="font-normal opacity-80">· {sub}</span>
      </button>
    </div>
  );
}
