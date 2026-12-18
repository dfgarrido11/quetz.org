'use client';

import { useState } from 'react';
import { ArrowRight, Check, Gift } from 'lucide-react';
import type { HomeCopy } from '@/lib/home-copy';
import type { StoryCopy } from '@/lib/story-copy';
import { GIFT_PLAN, LOW_COST_TREE_PRICE_EUR, SUBSCRIPTION_PLANS, type PlanId } from '@/lib/plans';
import { euro, type SheetPreset } from '../site/sections';
import { Photo } from './motion';

const PLAN_ORDER: PlanId[] = ['cafe', 'bosque_small', 'bosque_grande'];
const PLATE_PHOTOS = ['pines', 'fruit', 'citrus'] as const;
const ROMAN = ['I', 'II', 'III'];

/**
 * Prices as plates from a field book: numbered, captioned, set on paper.
 * The switch between monthly and once is a real tab list.
 */
export default function Plates({ c, s, lang, onOpen }: { c: HomeCopy; s: StoryCopy; lang: string; onOpen: (p: SheetPreset) => void }) {
  const [tab, setTab] = useState<'monthly' | 'once'>('monthly');
  const p = c.pricing;

  const once = [
    { key: 'low', price: LOW_COST_TREE_PRICE_EUR, copy: p.onceLow, species: 'pino', photo: 'pines' },
    { key: 'high', price: GIFT_PLAN.priceOnce, copy: p.onceHigh, species: 'cafe', photo: 'fruit' },
  ] as const;

  return (
    <section id="preise" aria-labelledby="plates-title" className="bg-bone text-night">
      <div className="mx-auto max-w-[88rem] px-5 py-14 sm:px-10 sm:py-32">
        <div className="grid gap-8 border-b border-night pb-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.14em]">{s.plates.kicker} · Zacapa, Guatemala</p>
            <h2 id="plates-title" className="mt-4 font-display text-[clamp(2.8rem,7vw,7rem)] font-normal leading-[0.9] tracking-[-0.03em]">
              {s.plates.title}
            </h2>
            <p className="mt-5 max-w-xl text-[1.05rem] leading-relaxed text-night/80">{tab === 'monthly' ? s.plates.lead : s.plates.onceLead}</p>
          </div>
          <div role="tablist" aria-label={p.eyebrow} className="inline-flex self-start border border-night font-mono text-[0.75rem] uppercase tracking-[0.1em]">
            {(['monthly', 'once'] as const).map((k) => (
              <button
                key={k}
                id={`tab-${k}`}
                role="tab"
                type="button"
                aria-selected={tab === k}
                aria-controls={`panel-${k}`}
                onClick={() => setTab(k)}
                className={`min-h-[44px] px-5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay ${
                  tab === k ? 'bg-night text-bone' : 'hover:bg-night/5'
                }`}
              >
                {k === 'monthly' ? `${s.plates.monthly} · ${s.plates.from} ${euro(SUBSCRIPTION_PLANS.cafe.priceMonthly, lang)}` : `${s.plates.once} · ${s.plates.from} ${euro(LOW_COST_TREE_PRICE_EUR, lang)}`}
              </button>
            ))}
          </div>
        </div>

          <div id="panel-monthly" role="tabpanel" aria-labelledby="tab-monthly" hidden={tab !== 'monthly'} className={`${tab === 'monthly' ? 'grid' : 'hidden'} gap-10 pt-10 md:grid-cols-3 md:gap-6`}>
            {PLAN_ORDER.map((id, i) => {
              const plan = SUBSCRIPTION_PLANS[id];
              return (
                <article key={id} className="plate group flex flex-col">
                  <div className="relative aspect-[16/9] overflow-hidden md:aspect-[4/5]">
                    <Photo name={PLATE_PHOTOS[i]} alt={s.plates.caps[i]} sizes="(min-width:768px) 30vw, 100vw" className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.05]" />
                    <span className="absolute left-3 top-3 bg-bone px-2 py-1 font-mono text-[0.68rem] uppercase tracking-[0.08em]">
                      {s.plates.plate} {ROMAN[i]}
                    </span>
                  </div>
                  <p className="mt-2 flex justify-between font-mono text-[0.66rem] uppercase tracking-[0.08em] text-night/70">
                    <span>Fig. {i + 1} · {s.plates.caps[i]}</span>
                    <span>Feb. 2022</span>
                  </p>
                  <h3 className="mt-6 font-display text-[2.2rem] leading-none">{p.plans[id].name}</h3>
                  <p className="mt-1 font-mono text-[0.75rem] uppercase tracking-[0.08em] text-night/70">{s.plates.trees(plan.treesPerMonth)}</p>
                  <p className="mt-5 flex items-baseline gap-2">
                    <span className="font-display text-[4.2rem] leading-none tracking-[-0.02em]">{euro(plan.priceMonthly, lang)}</span>
                    <span className="text-night/70">{s.plates.perMonth}</span>
                  </p>
                  <p className="mt-2 font-mono text-[0.75rem] uppercase tracking-[0.08em] text-clay">
                    {s.plates.perTree(euro(plan.priceMonthly / plan.treesPerMonth, lang))} · {s.plates.year(plan.treesPerMonth * 12)}
                  </p>
                  <p className="mt-3 flex-1 leading-relaxed text-night/75">{p.plans[id].note}</p>
                  <button type="button" onClick={() => onOpen({ mode: 'monthly', plan: id })} aria-label={`${s.plates.choose}: ${p.plans[id].name}, ${euro(plan.priceMonthly, lang)} ${s.plates.perMonth}`} className={`plate-btn mt-6 ${id === 'bosque_small' ? 'plate-btn-solid' : ''}`}>
                    {s.plates.choose}
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </button>
                </article>
              );
            })}
          </div>
          <div id="panel-once" role="tabpanel" aria-labelledby="tab-once" hidden={tab !== 'once'} className={`${tab === 'once' ? 'grid' : 'hidden'} gap-10 pt-10 md:grid-cols-2 md:gap-6`}>
            {once.map((o, i) => (
              <article key={o.key} className="plate group grid gap-6 sm:grid-cols-[0.9fr_1.1fr]">
                <div className="relative aspect-[16/9] overflow-hidden sm:aspect-[4/5]">
                  <Photo name={o.photo} alt={o.copy.name} sizes="(min-width:768px) 22vw, 100vw" className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.05]" />
                  <span className="absolute left-3 top-3 bg-bone px-2 py-1 font-mono text-[0.68rem] uppercase tracking-[0.08em]">
                    {s.plates.plate} {ROMAN[i]}
                  </span>
                </div>
                <div className="flex flex-col">
                  <h3 className="font-display text-[2.2rem] leading-none">{o.copy.name}</h3>
                  <p className="mt-5 flex items-baseline gap-2">
                    <span className="font-display text-[4.2rem] leading-none tracking-[-0.02em]">{euro(o.price, lang)}</span>
                    <span className="text-night/70">{p.perTree}</span>
                  </p>
                  <p className="mt-3 flex-1 leading-relaxed text-night/75">{o.copy.note}</p>
                  <div className="mt-6 flex flex-col gap-3">
                    <button type="button" onClick={() => onOpen({ mode: 'once', species: o.species })} aria-label={`${s.plates.choose}: ${o.copy.name}, ${euro(o.price, lang)}`} className="plate-btn plate-btn-solid">
                      {s.plates.choose}
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </button>
                    <button type="button" onClick={() => onOpen({ mode: 'once', species: o.species, gift: true })} className="plate-btn">
                      <Gift className="h-4 w-4" aria-hidden />
                      {c.gift.eyebrow}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

        <div className="mt-14 border-t border-night pt-6">
          <p className="font-mono text-[0.75rem] uppercase tracking-[0.1em]">{s.plates.incTitle}</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {s.plates.inc.map((t) => (
              <li key={t} className="flex items-start gap-2 leading-snug text-night/85">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-clay" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <ul className="mt-8 flex flex-wrap gap-x-10 gap-y-3 border-t border-night pt-6 font-mono text-[0.75rem] uppercase tracking-[0.08em]">
          {p.trust.map((t) => (
            <li key={t} className="flex items-center gap-2">
              <Check className="h-4 w-4 text-clay" aria-hidden />
              {t}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
