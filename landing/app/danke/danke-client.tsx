'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/lib/language-context';
import { HOME_COPY, toHomeLang } from '@/lib/home-copy';
import SiteHeader from '../_components/site/site-header';
import SiteFooter from '../_components/site/site-footer';
import { PROOF_PHOTOS } from '../_components/site/sections';
import { body, display } from '../_components/site/fonts';

function Inner() {
  const { language } = useLanguage();
  const c = HOME_COPY[toHomeLang(language)];
  const isGift = useSearchParams().get('gift') === '1';
  return (
    <main id="inhalt" className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 md:py-24">
      <div>
        <CheckCircle2 className="h-10 w-10 text-moss" aria-hidden />
        <h1 className="mt-6 font-display text-[2.6rem] font-medium leading-[1.02] tracking-[-0.02em] text-ink sm:text-6xl">{c.thanks.title}</h1>
        <p className="lead mt-6 max-w-md">{c.thanks.lead}</p>
        {isGift && <p className="lead mt-3 max-w-md">{c.thanks.giftLead}</p>}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/" className="btn-primary">{c.thanks.home}</Link>
          <Link href="/mi-bosque" className="btn-secondary">{c.thanks.forest}</Link>
        </div>
      </div>
      <figure className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-paper-deep">
        <Image src={PROOF_PHOTOS[1].src} alt={c.proof.alts[1]} fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" priority />
      </figure>
    </main>
  );
}

export default function DankeClient() {
  return (
    <div className={`site-root ${display.variable} ${body.variable} min-h-screen bg-paper text-ink`}>
      <SiteHeader />
      <Suspense>
        <Inner />
      </Suspense>
      <SiteFooter />
    </div>
  );
}
