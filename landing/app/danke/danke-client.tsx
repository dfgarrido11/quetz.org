'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { useLanguage } from '@/lib/language-context';
import { toHomeLang } from '@/lib/home-copy';
import { JOURNEY } from '@/lib/journey-copy';
import StoryPage from '../_components/story/story-page';
import { Chapters } from '../_components/story/journey';
import { Photo } from '../_components/story/motion';

type Status = { ready: boolean; trees: { id: string; species: string | null }[]; gift: { recipientName: string; sent: boolean; quantity: number } | null };

function Inner() {
  const { language } = useLanguage();
  const lang = toHomeLang(language);
  const t = JOURNEY[lang];
  const params = useSearchParams();
  const sessionId = params.get('session_id');
  const isGift = params.get('gift') === '1';
  const [st, setSt] = useState<Status | null>(null);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!sessionId) return;
    let stop = false;
    let tries = 0;
    const tick = async () => {
      tries += 1;
      try {
        const r = await fetch(`/api/story/checkout-status?session_id=${encodeURIComponent(sessionId)}`, { cache: 'no-store' });
        if (r.ok) {
          const j: Status = await r.json();
          if (!stop) setSt(j);
          if (j.ready) return;
        }
      } catch {
        /* keep trying */
      }
      if (tries > 15) setSlow(true);
      if (!stop && tries < 40) setTimeout(tick, tries < 10 ? 1500 : 4000);
    };
    tick();
    return () => {
      stop = true;
    };
  }, [sessionId]);

  const n = st?.trees.length ?? 0;
  const title = isGift || st?.gift ? t.thanks.titleGift : n > 1 ? t.thanks.titleMany(n) : t.thanks.title;
  const waiting = sessionId && !st?.ready;

  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-5 pb-24 sm:px-10 lg:grid-cols-[1.1fr_.9fr] lg:items-end">
      <div>
        <p className="font-mono text-[0.72rem] uppercase tracking-[0.18em] text-lime">{t.thanks.kicker}</p>
        <h1 className="mt-5 font-display text-[clamp(2.8rem,7vw,6rem)] font-normal leading-[0.95] tracking-[-0.02em]">{title}</h1>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-bone/80" aria-live="polite">
          {st?.gift ? t.thanks.giftSent(st.gift.recipientName) : waiting ? (slow ? t.thanks.slow : t.thanks.waiting) : t.thanks.mail}
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          {n === 1 && (
            <Link href={`/baum/${st!.trees[0].id}?lang=${lang}`} className="story-cta">
              {t.thanks.seeTree} →
            </Link>
          )}
          {n > 1 && (
            <Link href="/mi-bosque" className="story-cta">
              {t.thanks.seeForest} →
            </Link>
          )}
          <Link href="/" className="story-ghost">
            {t.thanks.home}
          </Link>
        </div>
        <Chapters lang={lang} step={0} className="mt-16" />
      </div>
      <figure>
        <div className="aspect-[4/5] overflow-hidden rounded-[4px]">
          <Photo name="shoot" alt="" className="h-full w-full object-cover" />
        </div>
        <figcaption className="mt-3 font-mono text-[0.66rem] uppercase tracking-[0.14em] text-bone/50">{t.thanks.photoCap}</figcaption>
      </figure>
    </section>
  );
}

export default function DankeClient() {
  return (
    <StoryPage>
      <Suspense>
        <Inner />
      </Suspense>
    </StoryPage>
  );
}
