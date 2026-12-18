'use client';

import { ArrowDown, ArrowRight, Gift } from 'lucide-react';
import type { StoryCopy } from '@/lib/story-copy';
import { Photo, useReducedMotion, useStickyProgress } from './motion';
import type { SheetPreset } from '../site/sections';

/**
 * The opening shot. Two real aerial photos of Zacapa sit on top of each other;
 * scrolling drags a seam from right to left until the dry slope has become the
 * forested one. The caption says plainly that these are two places.
 *
 * All motion is CSS driven by one variable (--p, 0–1) so it costs no renders.
 */
export default function SeamHero({ s, onOpen }: { s: StoryCopy; onOpen: (p: SheetPreset) => void }) {
  const reduced = useReducedMotion();
  const ref = useStickyProgress<HTMLElement>();

  return (
    <section
      ref={ref}
      aria-labelledby="hero-title"
      className={`seam-hero relative ${reduced ? 'h-[100svh]' : 'h-[180svh]'}`}
      style={{ ['--p' as string]: 0 }}
      data-reduced={reduced || undefined}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-night">
        {/* dry slope, full frame */}
        <div className="seam-layer seam-dry absolute inset-0">
          <Photo name="dry" alt={s.hero.capLeft} eager className="h-full w-full object-cover" />
        </div>
        {/* forested slope, revealed from the right by the seam */}
        <div className="seam-layer seam-green absolute inset-0">
          <Photo name="green" alt={s.hero.capRight} eager className="h-full w-full object-cover" />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(14,12,9,.7)_0%,rgba(14,12,9,.45)_30%,rgba(14,12,9,.35)_50%,rgba(14,12,9,.9)_100%)] sm:bg-[linear-gradient(180deg,rgba(14,12,9,.6)_0%,rgba(14,12,9,0)_28%,rgba(14,12,9,0)_52%,rgba(14,12,9,.88)_100%)]" />
        <div className="grain pointer-events-none absolute inset-0" aria-hidden />

        {/* the seam itself */}
        <div className="seam-line pointer-events-none absolute inset-y-0 hidden w-px bg-bone/90 sm:block" aria-hidden>
          <span className="absolute left-1/2 top-1/2 hidden h-[60px] w-[60px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-bone/80 bg-night/30 text-[0.56rem] uppercase tracking-[0.16em] backdrop-blur-md sm:grid sm:h-[72px] sm:w-[72px] sm:text-[0.62rem]" >
            <span className="seam-knob-label">{s.hero.scroll}</span>
          </span>
        </div>

        {/* copy */}
        <div className="absolute inset-x-0 bottom-0 z-10 px-5 pb-6 text-bone sm:px-10 sm:pb-9">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <h1 id="hero-title" className="font-display text-[clamp(4.2rem,12.5vw,13rem)] font-normal leading-[0.84] tracking-[-0.025em]">
              <span className="hero-line block">{s.hero.a}</span>
              <span className="hero-line hero-line-2 block italic text-lime">{s.hero.b}</span>
            </h1>
            <div className="hero-aside max-w-[23rem] pb-2 lg:pb-6">
              <p className="text-[1.05rem] leading-relaxed text-bone/90 sm:text-[1.1rem]">{s.hero.lead}</p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button type="button" className="story-cta" onClick={() => onOpen({ mode: 'monthly' })}>
                  {s.hero.cta}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
                <button type="button" className="story-ghost" onClick={() => onOpen({ mode: 'once', gift: true })}>
                  <Gift className="h-4 w-4" aria-hidden />
                  {s.hero.gift}
                </button>
              </div>
              <p className="mt-3 text-sm font-medium text-bone">{s.hero.from}</p>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-bone/20 pt-4 text-[0.68rem] uppercase tracking-[0.16em] text-bone/75">
            <span>14.9° N · 89.5° W</span>
            <span className="hidden sm:inline">
              ← {s.hero.capLeft} · {s.hero.capRight} →
            </span>
            <span>{s.hero.capNote}</span>
            <span className="hidden md:inline">{s.hero.distance}</span>
          </div>
        </div>

        {!reduced && (
          <a href="#boden" className="absolute right-5 top-24 z-10 hidden items-center gap-2 text-[0.68rem] uppercase tracking-[0.16em] text-bone/80 sm:right-10 md:flex">
            <ArrowDown className="h-3.5 w-3.5 animate-bounce" aria-hidden />
            {s.hero.scroll}
          </a>
        )}
      </div>
    </section>
  );
}
