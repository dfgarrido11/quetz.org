'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { useEffect, useMemo, useState } from 'react';
import { Gift, Loader2, Lock, Minus, Plus, X } from 'lucide-react';
import type { HomeCopy } from '@/lib/home-copy';
import { ACTIVE_SPECIES, SUBSCRIPTION_PLANS, giftPriceFor, type PlanId } from '@/lib/plans';
import { euro, type SheetPreset } from './sections';

const PLAN_ORDER: PlanId[] = ['cafe', 'bosque_small', 'bosque_grande'];
const MAX_QTY = 50;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Props = {
  open: boolean;
  preset: SheetPreset;
  onOpenChange: (open: boolean) => void;
  c: HomeCopy;
  lang: string;
};

/**
 * One sheet for every purchase on the home page: a monthly plan, a single tree
 * or a gift. It posts to /api/checkout/cart, which prices everything on the
 * server, and hands over to Stripe Checkout.
 */
export default function AdoptSheet({ open, preset, onOpenChange, c, lang }: Props) {
  const s = c.sheet;
  const [mode, setMode] = useState<'monthly' | 'once'>(preset.mode);
  const [gift, setGift] = useState(Boolean(preset.gift));
  const [plan, setPlan] = useState<PlanId>(preset.plan ?? 'bosque_small');
  const [species, setSpecies] = useState<string>(preset.species ?? 'pino');
  const [qty, setQty] = useState(1);
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Every time the sheet opens, start from what the visitor clicked.
  useEffect(() => {
    if (!open) return;
    setMode(preset.gift ? 'once' : preset.mode);
    setGift(Boolean(preset.gift));
    if (preset.plan) setPlan(preset.plan);
    setSpecies(preset.species ?? 'pino');
    setQty(1);
    setError(null);
    setBusy(false);
  }, [open, preset]);

  const unit = mode === 'monthly' ? SUBSCRIPTION_PLANS[plan].priceMonthly : giftPriceFor(species);
  const total = mode === 'monthly' ? unit : unit * qty;
  const giftValid = !gift || (recipientName.trim().length > 1 && EMAIL_RE.test(recipientEmail.trim()) && (!senderEmail || EMAIL_RE.test(senderEmail.trim())));

  const speciesList = useMemo(
    () => [...ACTIVE_SPECIES].sort((a, b) => giftPriceFor(a) - giftPriceFor(b)),
    [],
  );

  const chooseGift = (g: boolean) => {
    setGift(g);
    if (g) setMode('once');
    setError(null);
  };

  async function checkout() {
    if (!giftValid) {
      setError(s.errFields);
      return;
    }
    setBusy(true);
    setError(null);
    const speciesName = c.species[species] ?? species;
    const items =
      mode === 'monthly'
        ? [
            {
              planId: plan,
              type: 'subscription',
              planName: c.pricing.plans[plan].name,
              name: `QUETZ · ${c.pricing.plans[plan].name}`,
              treesPerMonth: SUBSCRIPTION_PLANS[plan].treesPerMonth,
              quantity: 1,
            },
          ]
        : [
            {
              treeId: species,
              treeName: speciesName,
              name: `QUETZ · ${speciesName}`,
              quantity: qty,
              isGift: gift,
            },
          ];
    try {
      const res = await fetch('/api/checkout/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          language: lang,
          returnTo: 'home',
          ...(gift
            ? {
                recipientName: recipientName.trim(),
                recipientEmail: recipientEmail.trim(),
                senderEmail: senderEmail.trim() || undefined,
                message: message.trim() || undefined,
                occasion: 'gift',
              }
            : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error(data.error || `HTTP ${res.status}`);
      window.location.href = data.url;
    } catch {
      setError(s.err);
      setBusy(false);
    }
  }

  const seg = (active: boolean) =>
    `flex-1 min-h-[44px] rounded-full px-4 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-clay ${
      active ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink'
    }`;

  const field =
    'mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-[16px] text-ink placeholder:text-ink-faint focus:border-ink/40 focus:outline-none focus:ring-2 focus:ring-clay/30';

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLElement | null)?.focus();
          }}
          className="site-root fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col rounded-t-[28px] bg-paper shadow-2xl outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-8 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:max-h-[88vh] sm:w-[560px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[28px] sm:data-[state=open]:zoom-in-95 sm:data-[state=open]:slide-in-from-bottom-0"
        >
          <div className="flex items-center justify-between border-b border-ink/10 px-6 py-4">
            <Dialog.Title className="font-display text-2xl text-ink">{gift ? s.giftTitle : s.title}</Dialog.Title>
            <Dialog.Close className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-soft hover:bg-ink/5 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-clay" aria-label={s.close}>
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">{s.secure}</Dialog.Description>

          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
            <div className="flex rounded-full bg-paper-deep p-1" role="group" aria-label={`${s.forMe} / ${s.asGift}`}>
              <button type="button" aria-pressed={!gift} className={seg(!gift)} onClick={() => chooseGift(false)}>
                {s.forMe}
              </button>
              <button type="button" aria-pressed={gift} className={seg(gift)} onClick={() => chooseGift(true)}>
                <span className="inline-flex items-center gap-1.5">
                  <Gift className="h-4 w-4" aria-hidden />
                  {s.asGift}
                </span>
              </button>
            </div>

            {!gift ? (
              <div className="flex rounded-full bg-paper-deep p-1" role="group" aria-label={`${s.monthly} / ${s.once}`}>
                <button type="button" aria-pressed={mode === 'monthly'} className={seg(mode === 'monthly')} onClick={() => setMode('monthly')}>
                  {s.monthly}
                </button>
                <button type="button" aria-pressed={mode === 'once'} className={seg(mode === 'once')} onClick={() => setMode('once')}>
                  {s.once}
                </button>
              </div>
            ) : (
              <p className="text-sm text-ink-soft">{s.giftOnlyOnce}</p>
            )}

            {mode === 'monthly' ? (
              <fieldset>
                <legend className="sr-only">{s.monthly}</legend>
                <div className="space-y-2.5">
                  {PLAN_ORDER.map((id) => {
                    const p = SUBSCRIPTION_PLANS[id];
                    const active = plan === id;
                    return (
                      <label
                        key={id}
                        className={`flex cursor-pointer items-center justify-between gap-4 rounded-2xl border px-5 py-4 transition ${
                          active ? 'border-ink bg-white shadow-sm' : 'border-ink/15 hover:border-ink/35'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <input type="radio" name="plan" value={id} checked={active} onChange={() => setPlan(id)} className="h-4 w-4 accent-[#B85A24]" />
                          <span>
                            <span className="block font-semibold text-ink">{c.pricing.plans[id].name}</span>
                            <span className="block text-sm text-ink-soft">{c.pricing.treesMonth(p.treesPerMonth)}</span>
                          </span>
                        </span>
                        <span className="whitespace-nowrap font-display text-xl text-ink">
                          {euro(p.priceMonthly, lang)}
                          <span className="ml-1 font-body text-sm text-ink-soft">{c.pricing.perMonth}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ) : (
              <>
                <fieldset>
                  <legend className="text-sm font-semibold text-ink">{s.species}</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {speciesList.map((sp) => {
                      const active = species === sp;
                      return (
                        <button
                          key={sp}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSpecies(sp)}
                          className={`min-h-[40px] rounded-full border px-4 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-clay ${
                            active ? 'border-ink bg-ink text-paper' : 'border-ink/15 text-ink hover:border-ink/40'
                          }`}
                        >
                          {c.species[sp]} · {euro(giftPriceFor(sp), lang)}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
                <div className="flex items-center justify-between">
                  <span id="qty-label" className="text-sm font-semibold text-ink">{s.qty}</span>
                  <div className="flex items-center gap-1 rounded-full border border-ink/15 p-1" role="group" aria-labelledby="qty-label">
                    <button type="button" aria-label="−" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-ink/5 disabled:opacity-30">
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center font-semibold tabular-nums text-ink" aria-live="polite">{qty}</span>
                    <button type="button" aria-label="+" disabled={qty >= MAX_QTY} onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-ink/5 disabled:opacity-30">
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </>
            )}

            {gift && (
              <div className="space-y-4">
                <label className="block text-sm font-semibold text-ink">
                  {s.recipientName}
                  <input className={field} value={recipientName} onChange={(e) => { setRecipientName(e.target.value); setError(null); }} autoComplete="off" maxLength={80} required />
                </label>
                <label className="block text-sm font-semibold text-ink">
                  {s.recipientEmail}
                  <input className={field} type="email" inputMode="email" value={recipientEmail} onChange={(e) => { setRecipientEmail(e.target.value); setError(null); }} autoComplete="off" maxLength={120} required />
                </label>
                <label className="block text-sm font-semibold text-ink">
                  {s.senderEmail}
                  <input className={field} type="email" inputMode="email" value={senderEmail} onChange={(e) => { setSenderEmail(e.target.value); setError(null); }} autoComplete="email" maxLength={120} />
                </label>
                <label className="block text-sm font-semibold text-ink">
                  {s.message}
                  <textarea className={`${field} min-h-[88px] resize-y`} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={400} />
                </label>
                <figure aria-label={s.certPreview} className="relative overflow-hidden rounded-2xl border border-[#d9cdb5] bg-[#FBF7EE] px-6 py-6 text-center shadow-[inset_0_0_0_6px_#FBF7EE,inset_0_0_0_7px_#e4d8c0]">
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-clay">{s.certTitle}</p>
                  <p className="mt-3 text-xs text-ink-faint">{s.certFor}</p>
                  <p className="mt-1 min-h-[2.2rem] break-words font-display text-[1.75rem] italic leading-tight text-ink transition-all">
                    {recipientName.trim() || s.certSomeone}
                  </p>
                  <p className="mt-2 text-sm text-ink-soft">
                    {qty} × {c.species[species] ?? species} · Zacapa, Guatemala
                  </p>
                  {message.trim() && <p className="mx-auto mt-3 max-w-[26rem] whitespace-pre-line break-words font-display text-base italic text-ink-soft">“{message.trim()}”</p>}
                  <figcaption className="mt-4 text-[0.65rem] uppercase tracking-[0.16em] text-ink-faint">{s.certPreview}</figcaption>
                </figure>

              </div>
            )}
          </div>

          <div className="border-t border-ink/10 bg-paper px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-ink-soft">{s.total}</span>
              <span className="font-display text-3xl text-ink" aria-live="polite">
                {euro(total, lang)}
                {mode === 'monthly' && <span className="ml-1.5 font-body text-sm text-ink-soft">{s.perMonth}</span>}
              </span>
            </div>
            {error && (
              <p role="alert" className="mt-3 rounded-xl bg-clay-light px-4 py-3 text-sm text-clay-dark">
                {error}
              </p>
            )}
            <button type="button" onClick={checkout} disabled={busy} className="btn-primary mt-4 w-full text-base">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Lock className="h-4 w-4" aria-hidden />}
              {busy ? s.paying : s.pay}
            </button>
            <p className="mt-3 text-center text-xs text-ink-faint">{s.secure}</p>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
