'use client';

import { useEffect, useRef, useState } from 'react';
import type { StoryCopy } from '@/lib/story-copy';
import { PROOF_PHOTOS } from '../site/sections';
import { Photo, useReducedMotion, useStickyProgress, useViewProgress } from './motion';

/* ------------------------------------------------------------ Chapter head */

function ChapterHead({ n, kicker, title, id }: { n: string; kicker: string; title: string; id: string }) {
  return (
    <header>
      <p className="flex items-baseline gap-4 text-[0.7rem] uppercase tracking-[0.2em] text-bone/70">
        <span className="font-display text-[4.5rem] leading-none tracking-normal text-lime sm:text-[7rem]">{n}</span>
        {kicker}
      </p>
      <h2 id={id} className="mt-6 font-display text-[clamp(2.6rem,6vw,5.6rem)] font-normal leading-[0.95] tracking-[-0.02em]">
        {title}
      </h2>
    </header>
  );
}

/* ------------------------------------------------------------ 01 · Ground */

export function Ground({ s }: { s: StoryCopy }) {
  const ref = useViewProgress<HTMLElement>();
  return (
    <section id="boden" ref={ref} aria-labelledby="ch1" className="ground relative bg-night px-5 py-28 text-bone sm:px-10 sm:py-40">
      <div className="mx-auto grid max-w-[88rem] gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-end lg:gap-24">
        <div>
          <ChapterHead n={s.ch1.n} kicker={s.ch1.kicker} title={s.ch1.title} id="ch1" />
          <p className="mt-8 max-w-[34rem] text-lg leading-relaxed text-bone/80">{s.ch1.body}</p>
          <p className="mt-6 text-xs text-bone/55">
            <a className="underline decoration-bone/30 underline-offset-4 hover:text-bone" href="https://livinginguatemala.com/es/blog/corredor-seco-guatemala/" target="_blank" rel="noopener noreferrer">
              {s.ch1.source}
            </a>
          </p>
        </div>
        <figure>
          <div className="ground-frame relative aspect-[4/5] overflow-hidden sm:aspect-[4/3]">
            <Photo name="soil" alt={s.ch1.cap} sizes="(min-width: 1024px) 55vw, 100vw" className="ground-img absolute inset-0 h-[118%] w-full object-cover" />
          </div>
          <figcaption className="mt-3 text-[0.68rem] uppercase tracking-[0.16em] text-bone/60">{s.ch1.cap}</figcaption>
        </figure>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ 02 · People */

const PORTRAITS = [
  { name: 'farmer-hat', alt: 'hat' },
  { name: 'farmer-cap', alt: 'cap' },
  { name: 'farmer-field', alt: 'field' },
  { name: 'farmer-young', alt: 'young' },
] as const;

/**
 * A pinned strip that slides sideways while you scroll down (desktop), or a
 * swipeable row (touch / reduced motion). Portraits first, then the four photos
 * from real adoptions.
 */
export function People({ s }: { s: StoryCopy }) {
  const reduced = useReducedMotion();
  const [wide, setWide] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (pointer: fine)');
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const measure = () => {
      const t = track.current;
      if (t) setShift(Math.max(0, t.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [wide]);

  const pinned = wide && !reduced;
  const ref = useStickyProgress<HTMLElement>();

  return (
    <section
      ref={ref}
      aria-labelledby="ch2"
      className="people relative bg-night text-bone"
      style={pinned ? { height: `calc(100svh + ${shift}px)`, ['--shift' as string]: `${shift}px` } : undefined}
      data-pinned={pinned || undefined}
    >
      <div className={pinned ? 'sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden' : 'py-24'}>
        <div className="px-5 sm:px-10">
          <ChapterHead n={s.ch2.n} kicker={s.ch2.kicker} title={s.ch2.title} id="ch2" />
          <p className="mt-6 max-w-[38rem] text-lg leading-relaxed text-bone/80">{s.ch2.body}</p>
        </div>
        <div
          ref={track}
          className={`people-track mt-12 flex gap-5 px-5 sm:gap-6 sm:px-10 ${pinned ? 'w-max' : 'snap-x snap-mandatory overflow-x-auto pb-4'}`}
          tabIndex={pinned ? undefined : 0}
          aria-label={s.ch2.portraits}
        >
          {PORTRAITS.map((p, i) => (
            <figure key={p.name} className="w-[78vw] shrink-0 snap-start sm:w-[42vw] lg:w-[24vw]">
              <div className="relative aspect-[4/5] overflow-hidden">
                <Photo name={p.name} alt={s.ch2.alts[p.alt]} sizes="(min-width:1024px) 30vw, 80vw" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 hover:scale-[1.04]" />
              </div>
              <figcaption className="mt-3 text-[0.66rem] uppercase tracking-[0.16em] text-bone/60">
                {String(i + 1).padStart(2, '0')} · {s.ch2.portraits}
              </figcaption>
            </figure>
          ))}
          {PROOF_PHOTOS.map((p, i) => (
            <figure key={p.src} className="w-[60vw] shrink-0 snap-start sm:w-[30vw] lg:w-[22vw]">
              <div className="relative aspect-[4/5] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt={s.ch2.plantings} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              </div>
              <figcaption className="mt-3 text-[0.66rem] uppercase tracking-[0.16em] text-lime/80">
                {String(i + 5).padStart(2, '0')} · {s.ch2.plantings}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ 03 · Route */

const KM = 9145;

function ZacapaTime() {
  const [t, setT] = useState('');
  useEffect(() => {
    const f = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Guatemala' });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{t}</span>;
}

/**
 * ZACAPA set huge with the canopy inside the letters, and the 9,145 km arc that
 * draws itself as you scroll. The counter runs with it.
 */
export function Route({ s, lang }: { s: StoryCopy; lang: string }) {
  const reduced = useReducedMotion();
  const [km, setKm] = useState(KM);
  const videoRef = useRef<HTMLVideoElement>(null);
  const ref = useStickyProgress<HTMLElement>((p) => {
    if (reduced) return;
    setKm(Math.round(KM * Math.min(1, p / 0.85)));
    const v = videoRef.current;
    if (v && v.duration) {
      const t = Math.min(v.duration - 0.05, p * v.duration);
      if (Math.abs(v.currentTime - t) > 0.03) v.currentTime = t;
    }
  });

  // The zoom video is ~5 MB on phones: fetch it only when the chapter is
  // about one screen away, so the first visit does not pay for it.
  useEffect(() => {
    const v = videoRef.current;
    const el = ref.current;
    if (!v || !el || reduced) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          v.preload = 'auto';
          v.load();
          io.disconnect();
        }
      },
      { rootMargin: '120% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, reduced]);
  const fmt = new Intl.NumberFormat(lang === 'en' ? 'en-GB' : 'de-DE');

  return (
    <section ref={ref} aria-labelledby="ch3" className={`route relative bg-night text-bone ${reduced ? '' : 'h-[260svh]'}`} style={{ ['--p' as string]: reduced ? 1 : 0 }}>
      <div className={`${reduced ? 'relative min-h-[100svh]' : 'sticky top-0 h-[100svh]'} flex flex-col justify-between overflow-hidden px-5 py-24 sm:px-10 sm:py-28`}>
        {reduced ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/zacapa/zoom-end-desktop.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            muted
            playsInline
            preload="none"
            poster="/zacapa/zoom-start-desktop.jpg"
            aria-hidden
          >
            <source src="/zacapa/zoom-mobile.mp4" type="video/mp4" media="(max-aspect-ratio: 1/1)" />
            <source src="/zacapa/zoom-desktop.mp4" type="video/mp4" />
          </video>
        )}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(14,12,9,.75)_0%,rgba(14,12,9,0)_32%,rgba(14,12,9,0)_60%,rgba(14,12,9,.85)_100%)]" aria-hidden />

        <div className="relative z-10 flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="flex items-baseline gap-4 text-[0.7rem] uppercase tracking-[0.2em] text-bone/70">
              <span className="font-display text-[4.5rem] leading-none tracking-normal text-maize sm:text-[7rem]">{s.ch3.n}</span>
              {s.ch3.kicker}
            </p>
            <h2 id="ch3" className="mt-4 max-w-[46rem] font-display text-[clamp(2.2rem,4.6vw,4.4rem)] font-normal leading-[1] tracking-[-0.02em]">
              {s.ch3.title} <span className="italic text-maize">{s.ch3.title2}</span>
            </h2>
          </div>
          <p className="hidden text-right text-[0.7rem] uppercase tracking-[0.16em] text-bone/70 sm:block">
            {s.ch3.clock}
            <span className="mt-1 block font-display text-4xl normal-case tracking-normal text-bone">
              <ZacapaTime />
            </span>
          </p>
        </div>

        <div className="relative z-10">
          <div className="h-px w-full bg-bone/20">
            <div className="h-px origin-left bg-maize" style={{ transform: 'scaleX(min(1, calc(var(--p) / .85)))' }} />
          </div>
          <div className="mt-4 flex items-end justify-between gap-6 text-[0.7rem] uppercase tracking-[0.16em]">
            <span>
              ● {s.ch3.from}
              <br />
              <span className="text-bone/60">51.2° N · 6.8° E</span>
            </span>
            <span className="text-center">
              <span className="block font-display text-[clamp(3rem,7vw,6.5rem)] leading-none tracking-normal text-maize tabular-nums">{fmt.format(km)}</span>
              {s.ch3.km}
            </span>
            <span className="text-right text-maize">
              {s.ch3.to} ●
              <br />
              <span className="text-bone/60">14.9° N · 89.5° W</span>
            </span>
          </div>
          <p className="mx-auto mt-6 max-w-[34rem] text-center text-base leading-relaxed text-bone/85">{s.ch3.body}</p>
          <p className="mt-4 text-center text-[0.6rem] uppercase tracking-[0.14em] text-bone/45">{s.ch3.credit}</p>
        </div>
      </div>
    </section>
  );
}
