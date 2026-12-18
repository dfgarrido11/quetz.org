'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Check, ChevronDown, Gift, MapPin, Camera, Sprout, HandHeart, Building2, Flower2 } from 'lucide-react';
import type { HomeCopy } from '@/lib/home-copy';
import { Reveal, ZacapaClock } from './wow';
import { SUBSCRIPTION_PLANS, GIFT_PLAN, LOW_COST_TREE_PRICE_EUR, type PlanId } from '@/lib/plans';

/** The only four photos we can prove: real plantings from real adoptions. */
export const PROOF_PHOTOS = [
  { src: '/adoptions/cmojs80s90001ouwkl62mm4jr/1.jpg', w: 1200, h: 1600 },
  { src: '/adoptions/cmojs80s90001ouwkl62mm4jr/2.jpg', w: 1600, h: 1200 },
  { src: '/adoptions/cmojs812p0003ouwkywjf9uel/1.jpg', w: 1600, h: 1200 },
  { src: '/adoptions/cmojs812p0003ouwkywjf9uel/2.jpg', w: 1200, h: 1600 },
] as const;

export type SheetPreset = { mode: 'monthly' | 'once'; gift?: boolean; plan?: PlanId; species?: string };

export function euro(n: number, lang: string) {
  return new Intl.NumberFormat(lang === 'en' ? 'en-IE' : lang === 'es' ? 'es-ES' : 'de-DE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: Number.isInteger(n) ? 0 : 2,
  }).format(n);
}

/* ------------------------------------------------------------------ Hero */

export function Hero({ c, lang, onOpen }: { c: HomeCopy; lang: string; onOpen: (p: SheetPreset) => void }) {
  return (
    <section className="relative overflow-hidden bg-paper">
      <div className="paper-grain pointer-events-none absolute inset-0 opacity-70" aria-hidden />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-8 sm:px-8 md:grid-cols-[1.05fr_0.95fr] md:pb-24 md:pt-14 lg:gap-16">
        <div>
          <p className="eyebrow rise">
            <MapPin className="h-3.5 w-3.5" aria-hidden />
            {c.hero.eyebrow}
          </p>
          <h1 className="rise rise-2 mt-5 font-display text-[2.9rem] font-medium leading-[0.98] tracking-[-0.025em] text-ink sm:text-[4.1rem] lg:text-[4.75rem]">
            {c.hero.title1}
            <br />
            <span className="italic text-moss">{c.hero.title2}</span>
          </h1>
          <p className="lead rise rise-3 mt-6 max-w-[34rem]">{c.hero.lead}</p>
          <div className="rise rise-4 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button type="button" className="btn-primary px-7 text-base" onClick={() => onOpen({ mode: 'monthly' })}>
              {c.hero.primary}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
            <button type="button" className="btn-secondary px-6 text-base" onClick={() => onOpen({ mode: 'once', gift: true })}>
              <Gift className="h-4 w-4" aria-hidden />
              {c.hero.secondary}
            </button>
          </div>
          <p className="rise rise-4 mt-4 text-sm text-ink-faint">{c.hero.from}</p>
        </div>

        <div className="relative mx-auto w-full max-w-[460px] md:max-w-none">
          <figure className="relative ml-auto aspect-[4/5] w-[86%] overflow-hidden rounded-[28px] bg-paper-deep shadow-[0_30px_60px_-30px_rgba(16,38,28,0.55)]">
            <Image
              src={PROOF_PHOTOS[0].src}
              alt={c.proof.alts[0]}
              fill
              priority
              sizes="(min-width: 768px) 42vw, 86vw"
              className="object-cover"
            />
          </figure>
          <figure className="absolute -bottom-6 left-0 aspect-[4/3] w-[48%] overflow-hidden rounded-2xl border-[5px] border-paper bg-paper-deep shadow-[0_20px_40px_-20px_rgba(16,38,28,0.6)]">
            <Image src={PROOF_PHOTOS[2].src} alt={c.proof.alts[2]} fill sizes="(min-width: 768px) 20vw, 42vw" className="object-cover" />
          </figure>
          <div className="absolute right-3 top-5 rounded-2xl bg-paper/95 px-4 py-3 shadow-lg backdrop-blur sm:right-[-12px]">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-ink-faint">{c.hero.cardLabel}</p>
            <p className="mt-1 flex items-center gap-1.5 font-display text-lg text-ink">
              <MapPin className="h-4 w-4 text-clay" aria-hidden />
              {c.hero.cardPlace}
            </p>
            <p className="font-mono text-xs tabular-nums text-ink-soft">14.9° N · 89.5° W</p>
            <ZacapaClock label={c.hero.clock} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- How it works */

const STEP_ICONS = [HandHeart, Sprout, Camera];

export function HowItWorks({ c }: { c: HomeCopy }) {
  return (
    <section id="so-gehts" className="border-t border-ink/10 bg-paper">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:py-28">
        <p className="eyebrow">{c.how.eyebrow}</p>
        <h2 className="h-section mt-4 max-w-2xl">{c.how.title}</h2>
        <ol className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-ink/10 bg-ink/10 md:grid-cols-3">
          {c.how.steps.map((s, i) => {
            const Icon = STEP_ICONS[i];
            return (
              <li key={s.t} className="flex flex-col bg-paper p-7 sm:p-9">
                <div className="flex items-center justify-between">
                  <span className="font-display text-5xl font-light text-clay">0{i + 1}</span>
                  <Icon className="h-6 w-6 text-moss" aria-hidden />
                </div>
                <h3 className="mt-8 font-display text-2xl text-ink">{s.t}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{s.d}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- Proof */

export function Proof({ c }: { c: HomeCopy }) {
  return (
    <section id="beweise" className="bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:py-28">
        <div className="grid gap-6 md:grid-cols-[1fr_1fr] md:items-end">
          <div>
            <p className="eyebrow !text-maize">{c.proof.eyebrow}</p>
            <h2 className="mt-4 font-display text-[2.1rem] font-medium leading-[1.08] tracking-[-0.015em] sm:text-5xl">{c.proof.title}</h2>
          </div>
          <p className="max-w-md text-[1.05rem] leading-relaxed text-paper/75 md:justify-self-end">{c.proof.lead}</p>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-12 md:grid-rows-[260px_260px]">
          {[
            { i: 3, cls: 'md:col-span-4 md:row-span-2 aspect-[3/4] md:aspect-auto' },
            { i: 1, cls: 'md:col-span-5 aspect-[4/3] md:aspect-auto' },
            { i: 0, cls: 'md:col-span-3 md:row-span-2 aspect-[3/4] md:aspect-auto' },
            { i: 2, cls: 'md:col-span-5 aspect-[4/3] md:aspect-auto' },
          ].map(({ i, cls }, k) => (
            <Reveal key={i} delay={k * 110} className={cls}>
            <figure className="group relative h-full w-full overflow-hidden rounded-2xl bg-white/5">
              <Image
                src={PROOF_PHOTOS[i].src}
                alt={c.proof.alts[i]}
                fill
                sizes="(min-width: 768px) 40vw, 50vw"
                className="object-cover transition duration-700 ease-out group-hover:scale-[1.03]"
              />
            </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- Pricing */

const PLAN_ORDER: PlanId[] = ['cafe', 'bosque_small', 'bosque_grande'];

export function Pricing({ c, lang, onOpen }: { c: HomeCopy; lang: string; onOpen: (p: SheetPreset) => void }) {
  const [tab, setTab] = useState<'monthly' | 'once'>('monthly');
  const p = c.pricing;

  return (
    <section id="preise" className="bg-paper-deep/60">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">{p.eyebrow}</p>
            <h2 className="h-section mt-4 max-w-xl">{p.title}</h2>
          </div>
          <div role="tablist" aria-label={p.eyebrow} className="inline-flex self-start rounded-full bg-paper p-1 shadow-[inset_0_0_0_1px_rgba(16,38,28,0.12)] md:self-auto">
            {(['monthly', 'once'] as const).map((k) => (
              <button
                key={k}
                role="tab"
                type="button"
                aria-selected={tab === k}
                onClick={() => setTab(k)}
                className={`min-h-[40px] rounded-full px-5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-clay ${
                  tab === k ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink'
                }`}
              >
                {k === 'monthly' ? p.monthly : p.once}
              </button>
            ))}
          </div>
        </div>

        {tab === 'monthly' ? (
          <div role="tabpanel" className="mt-12 grid gap-4 md:grid-cols-3">
            {PLAN_ORDER.map((id) => {
              const plan = SUBSCRIPTION_PLANS[id];
              const featured = id === 'bosque_small';
              return (
                <article
                  key={id}
                  className={`relative flex flex-col rounded-3xl p-7 sm:p-8 ${
                    featured ? 'bg-ink text-paper shadow-[0_30px_60px_-30px_rgba(16,38,28,0.7)]' : 'bg-paper text-ink shadow-[inset_0_0_0_1px_rgba(16,38,28,0.1)]'
                  }`}
                >
                  {featured && (
                    <span className="absolute right-6 top-6 rounded-full bg-maize px-3 py-1 text-xs font-semibold text-ink">{p.popular}</span>
                  )}
                  <h3 className="font-display text-2xl">{p.plans[id].name}</h3>
                  <p className={`mt-1 text-sm ${featured ? 'text-paper/70' : 'text-ink-soft'}`}>{p.treesMonth(plan.treesPerMonth)}</p>
                  <p className="mt-8 flex items-baseline gap-1.5">
                    <span className="font-display text-6xl font-medium tracking-tight">{euro(plan.priceMonthly, lang)}</span>
                    <span className={featured ? 'text-paper/70' : 'text-ink-soft'}>{p.perMonth}</span>
                  </p>
                  <p className={`mt-4 flex-1 text-[0.95rem] leading-relaxed ${featured ? 'text-paper/80' : 'text-ink-soft'}`}>{p.plans[id].note}</p>
                  <button
                    type="button"
                    onClick={() => onOpen({ mode: 'monthly', plan: id })}
                    className={`mt-8 ${featured ? 'btn-primary' : 'btn-secondary'} w-full`}
                  >
                    {p.choose}
                  </button>
                </article>
              );
            })}
          </div>
        ) : (
          <div role="tabpanel" className="mt-12 grid gap-4 md:grid-cols-2">
            {[
              { key: 'low', price: LOW_COST_TREE_PRICE_EUR, copy: p.onceLow, species: 'pino' },
              { key: 'high', price: GIFT_PLAN.priceOnce, copy: p.onceHigh, species: 'cafe' },
            ].map((o) => (
              <article key={o.key} className="flex flex-col rounded-3xl bg-paper p-7 shadow-[inset_0_0_0_1px_rgba(16,38,28,0.1)] sm:p-8">
                <h3 className="font-display text-2xl text-ink">{o.copy.name}</h3>
                <p className="mt-8 flex items-baseline gap-1.5 text-ink">
                  <span className="font-display text-6xl font-medium tracking-tight">{euro(o.price, lang)}</span>
                  <span className="text-ink-soft">{p.perTree}</span>
                </p>
                <p className="mt-4 flex-1 text-[0.95rem] leading-relaxed text-ink-soft">{o.copy.note}</p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <button type="button" onClick={() => onOpen({ mode: 'once', species: o.species })} className="btn-secondary flex-1">
                    {p.choose}
                  </button>
                  <button type="button" onClick={() => onOpen({ mode: 'once', species: o.species, gift: true })} className="btn-secondary flex-1">
                    <Gift className="h-4 w-4" aria-hidden />
                    {c.gift.eyebrow}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-ink-soft">
          {p.trust.map((t) => (
            <li key={t} className="flex items-center gap-2">
              <Check className="h-4 w-4 text-moss" aria-hidden />
              {t}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- Where money goes */

const SPLIT_COLORS = ['bg-moss', 'bg-maize', 'bg-ink-soft', 'bg-clay'];

export function MoneySplit({ c }: { c: HomeCopy }) {
  return (
    <section id="transparenz" className="bg-paper">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 md:grid-cols-[0.9fr_1.1fr] md:py-28">
        <div>
          <p className="eyebrow">{c.money.eyebrow}</p>
          <h2 className="h-section mt-4">{c.money.title}</h2>
          <p className="lead mt-5 max-w-md">{c.money.lead}</p>
          <Link href="/transparencia" className="mt-7 inline-flex items-center gap-2 font-semibold text-clay underline-offset-4 hover:underline focus:outline-none focus-visible:underline">
            {c.money.link}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        <div>
          <div className="flex h-4 w-full overflow-hidden rounded-full" aria-hidden>
            {c.money.parts.map((part, i) => (
              <div key={part.t} className={SPLIT_COLORS[i]} style={{ width: `${part.p}%` }} />
            ))}
          </div>
          <ul className="mt-8 divide-y divide-ink/10">
            {c.money.parts.map((part, i) => (
              <li key={part.t} className="grid grid-cols-[4.5rem_1fr] gap-4 py-5">
                <span className="flex items-start gap-2 font-display text-3xl tabular-nums text-ink">
                  <span className={`mt-3 h-2.5 w-2.5 shrink-0 rounded-full ${SPLIT_COLORS[i]}`} aria-hidden />
                  {part.p}%
                </span>
                <div>
                  <p className="font-semibold text-ink">{part.t}</p>
                  <p className="mt-1 text-[0.95rem] leading-relaxed text-ink-soft">{part.d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ Gift */

export function GiftBand({ c, onOpen }: { c: HomeCopy; onOpen: (p: SheetPreset) => void }) {
  return (
    <section id="verschenken" className="bg-paper px-5 pb-20 sm:px-8 md:pb-28">
      <div className="relative mx-auto grid max-w-6xl overflow-hidden rounded-[32px] bg-clay text-white md:grid-cols-[1.2fr_0.8fr]">
        <div className="relative z-10 p-8 sm:p-12 md:p-14">
          <p className="eyebrow !text-white">
            <Gift className="h-3.5 w-3.5" aria-hidden />
            {c.gift.eyebrow}
          </p>
          <h2 className="mt-4 font-display text-[2.1rem] font-medium leading-[1.08] tracking-[-0.015em] sm:text-5xl">{c.gift.title}</h2>
          <p className="mt-5 max-w-md text-[1.05rem] leading-relaxed text-white/85">{c.gift.lead}</p>
          <p className="mt-4 max-w-md font-semibold text-white">{c.gift.price}</p>
          <button
            type="button"
            onClick={() => onOpen({ mode: 'once', gift: true })}
            className="mt-8 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-6 py-2.5 font-semibold text-clay-dark transition hover:bg-paper focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-clay"
          >
            {c.gift.cta}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
          <div className="mt-10 flex flex-col gap-3 border-t border-white/20 pt-6 text-[0.95rem] sm:flex-row sm:gap-8">
            <Link href="/gedenkbaum" className="inline-flex items-center gap-2 text-white/90 underline-offset-4 hover:underline">
              <Flower2 className="h-4 w-4" aria-hidden />
              {c.gift.memorial}
            </Link>
            <Link href="/firmengeschenk" className="inline-flex items-center gap-2 text-white/90 underline-offset-4 hover:underline">
              <Building2 className="h-4 w-4" aria-hidden />
              {c.gift.companies}
            </Link>
          </div>
        </div>
        <div className="relative min-h-[260px]">
          <Image src={PROOF_PHOTOS[3].src} alt={c.proof.alts[3]} fill sizes="(min-width: 768px) 38vw, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-clay via-clay/10 to-transparent md:block" aria-hidden />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- FAQ */

export function Faq({ c }: { c: HomeCopy }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="fragen" className="border-t border-ink/10 bg-paper">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 md:grid-cols-[0.8fr_1.2fr] md:py-28">
        <div>
          <p className="eyebrow">{c.faq.eyebrow}</p>
          <h2 className="h-section mt-4">{c.faq.title}</h2>
        </div>
        <ul className="divide-y divide-ink/10 border-y border-ink/10">
          {c.faq.items.map((it, i) => {
            const isOpen = open === i;
            return (
              <li key={it.q}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left text-[1.05rem] font-semibold text-ink focus:outline-none focus-visible:text-clay"
                  >
                    {it.q}
                    <ChevronDown className={`h-5 w-5 shrink-0 text-ink-faint transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
                  </button>
                </h3>
                <div id={`faq-${i}`} hidden={!isOpen} className="pb-6 pr-10 leading-relaxed text-ink-soft">
                  {it.a}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

