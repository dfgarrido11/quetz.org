'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';

/** True when the visitor asked the OS for less motion. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return reduced;
}

/**
 * Smooth, inertial scrolling (Lenis). Off for reduced motion and for touch,
 * where native scrolling already feels right.
 */
export function SmoothScroll() {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || window.matchMedia('(pointer: coarse)').matches) return;
    let raf = 0;
    let lenis: { raf: (t: number) => void; destroy: () => void } | null = null;
    let cancelled = false;
    import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({ lerp: 0.09, anchors: true });
      const loop = (t: number) => {
        lenis?.raf(t);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      lenis?.destroy();
    };
  }, [reduced]);
  return null;
}

/**
 * Progress (0–1) of a tall section scrolling past a sticky viewport: 0 when its
 * top meets the top of the screen, 1 when its bottom meets the bottom.
 * Writes to a CSS variable (--p) on the element instead of re-rendering, so
 * scroll stays at 60 fps; `onChange` is for the few things React must show.
 */
export function useStickyProgress<T extends HTMLElement>(onChange?: (p: number) => void): RefObject<T> {
  const ref = useRef<T>(null);
  const cb = useRef(onChange);
  cb.current = onChange;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let last = -1;
    const tick = () => {
      const r = el.getBoundingClientRect();
      const span = Math.max(1, r.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / span));
      if (Math.abs(p - last) > 0.0005) {
        last = p;
        el.style.setProperty('--p', p.toFixed(4));
        cb.current?.(p);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return ref;
}

/**
 * Progress (0–1) of an element travelling through the viewport: 0 when its top
 * enters at the bottom, 1 when its bottom leaves at the top. Sets --v.
 */
export function useViewProgress<T extends HTMLElement>(): RefObject<T> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let visible = false;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    }, { rootMargin: '20% 0px' });
    io.observe(el);
    const tick = () => {
      if (visible) {
        const r = el.getBoundingClientRect();
        const total = r.height + window.innerHeight;
        const v = Math.min(1, Math.max(0, (window.innerHeight - r.top) / total));
        el.style.setProperty('--v', v.toFixed(4));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);
  return ref;
}

/** A responsive photo from /public/zacapa (640, 1200 and 2400 px WebP). */
export function Photo({
  name,
  alt,
  className = '',
  sizes = '100vw',
  eager = false,
  style,
}: {
  name: string;
  alt: string;
  className?: string;
  sizes?: string;
  eager?: boolean;
  style?: React.CSSProperties;
}) {
  const base = `/zacapa/${name}`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${base}-1200.webp`}
      srcSet={`${base}-640.webp 640w, ${base}-1200.webp 1200w, ${base}-2400.webp 2400w`}
      sizes={sizes}
      alt={alt}
      className={className}
      style={style}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : undefined}
      draggable={false}
    />
  );
}
