import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { JOURNEY, fmtDate } from '@/lib/journey-copy';
import { speciesName, toLang } from '@/lib/story-emails';
import { body, display, mono } from '../../../_components/story/fonts';
import PrintButton from './print-button';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Urkunde · Quetz', robots: { index: false, follow: false } };

type Props = { params: { adoptionId: string }; searchParams: { lang?: string } };

/** Printable certificate. Only exists once the tree is really planted (date + GPS). */
export default async function Certificate({ params, searchParams }: Props) {
  if (!/^[a-z0-9]{10,40}$/i.test(params.adoptionId)) notFound();
  const a = await prisma.adoption.findUnique({
    where: { id: params.adoptionId },
    select: { id: true, species: true, plantedAt: true, latitude: true, longitude: true, language: true, user: { select: { name: true } }, tree: { select: { species: true } } },
  });
  if (!a || !a.plantedAt) notFound();
  const lang = toLang(searchParams.lang ?? a.language);
  const t = JOURNEY[lang].cert;
  const who = a.user?.name?.split(' ')[0] ?? '';
  const gps = a.latitude != null && a.longitude != null ? `${a.latitude.toFixed(5)}, ${a.longitude.toFixed(5)}` : '—';
  return (
    <div className={`${display.variable} ${body.variable} ${mono.variable} min-h-screen bg-[#e9e0cc] py-10 print:bg-white print:py-0`} style={{ fontFamily: 'var(--font-body)' }}>
      <div className="mx-auto mb-6 flex max-w-[800px] justify-end px-4 print:hidden">
        <PrintButton label={t.print} />
      </div>
      <main className="mx-auto aspect-[1/1.414] max-w-[800px] bg-[#F2EAD9] p-[7%] text-[#0E0C09] shadow-2xl print:shadow-none">
        <div className="flex h-full flex-col border border-[#0E0C09]/40 p-[6%]">
          <div className="flex items-center justify-between">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/quetz-emblem.png" alt="Quetz" className="h-20 w-auto" />
            <p className="font-mono text-xs uppercase tracking-[0.18em]">{t.no} {a.id.slice(-6).toUpperCase()}</p>
          </div>
          <h1 className="mt-[12%] text-center font-display text-[clamp(2.4rem,6vw,4.2rem)] leading-none" style={{ fontFamily: 'var(--font-display)' }}>{t.title}</h1>
          <p className="mt-[8%] text-center text-lg">{t.line}</p>
          <p className="mt-3 text-center font-display text-5xl italic" style={{ fontFamily: 'var(--font-display)' }}>{who || '—'}</p>
          <p className="mt-6 text-center text-lg">{t.planted} {fmtDate(a.plantedAt, lang)}.</p>
          <dl className="mt-auto grid grid-cols-2 gap-6 border-t border-[#0E0C09]/30 pt-6 font-mono text-sm">
            <div><dt className="uppercase tracking-[0.14em] text-[#0E0C09]/60">{t.species}</dt><dd className="mt-1">{speciesName(a.species ?? a.tree?.species, lang)}</dd></div>
            <div><dt className="uppercase tracking-[0.14em] text-[#0E0C09]/60">{t.gps}</dt><dd className="mt-1 tabular-nums">{gps}</dd></div>
          </dl>
          <p className="mt-6 text-center font-mono text-[0.7rem] uppercase tracking-[0.16em] text-[#0E0C09]/60">quetz.org/baum/{a.id}</p>
        </div>
      </main>
    </div>
  );
}
