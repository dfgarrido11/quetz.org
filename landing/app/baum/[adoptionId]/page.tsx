import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { JOURNEY, fmtDate } from '@/lib/journey-copy';
import { speciesName, toLang } from '@/lib/story-emails';
import StoryPage from '../../_components/story/story-page';
import { Chapters } from '../../_components/story/journey';
import Share from './share';

export const dynamic = 'force-dynamic';

type Props = { params: { adoptionId: string }; searchParams: { lang?: string } };

async function load(id: string) {
  if (!/^[a-z0-9]{10,40}$/i.test(id)) return null;
  return prisma.adoption.findUnique({
    where: { id },
    select: {
      id: true, species: true, status: true, plantedAt: true, createdAt: true, latitude: true, longitude: true, language: true, giftId: true,
      tree: { select: { species: true } },
      updates: { orderBy: { createdAt: 'desc' }, select: { id: true, kind: true, note: true, photoUrl: true, createdAt: true } },
    },
  });
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const a = await load(params.adoptionId);
  const lang = toLang(searchParams.lang ?? a?.language);
  const sp = speciesName(a?.species ?? a?.tree?.species, lang);
  const photo = a?.updates.find((u) => u.photoUrl)?.photoUrl;
  return {
    title: `${sp} · Zacapa, Guatemala`,
    robots: { index: false, follow: false },
    openGraph: { title: `${sp} · Zacapa, Guatemala`, images: photo ? [photo] : ['/og-image.png'] },
  };
}

export default async function TreePage({ params, searchParams }: Props) {
  const a = await load(params.adoptionId);
  if (!a || a.status === 'cancelled') notFound();
  const lang = toLang(searchParams.lang ?? a.language);
  const t = JOURNEY[lang].tree;
  const speciesKey = a.species ?? a.tree?.species ?? null;
  const planted = !!a.plantedAt;
  const hero = a.updates.find((u) => u.photoUrl)?.photoUrl ?? null;
  const gps = a.latitude != null && a.longitude != null ? `${a.latitude.toFixed(5)}, ${a.longitude.toFixed(5)}` : null;
  const step = planted ? (a.updates.filter((u) => u.kind === 'update').length > 0 ? 2 : 1) : 0;

  return (
    <StoryPage lang={lang}>
      <article className="mx-auto max-w-6xl px-5 pb-24 sm:px-10">
        <header className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.18em] text-lime">
              {a.giftId ? `${t.from} · ` : ''}
              {t.kicker} · № {a.id.slice(-6).toUpperCase()}
            </p>
            <h1 className="mt-5 font-display text-[clamp(3rem,8vw,7rem)] font-normal leading-[0.9] tracking-[-0.02em]">
              {speciesKey ? speciesName(speciesKey, lang) : t.unnamed}
            </h1>
            {!speciesKey && <p className="mt-3 text-bone/70">{t.speciesTbd}. {t.speciesTbdNote}</p>}
            <p className="mt-6 inline-flex items-center gap-3 rounded-full border border-bone/25 px-4 py-2 font-mono text-[0.7rem] uppercase tracking-[0.14em]">
              <span className={`h-2 w-2 rounded-full ${planted ? 'bg-lime' : 'bg-maize'}`} aria-hidden />
              {planted ? t.statusPlanted(fmtDate(a.plantedAt!, lang)) : t.statusWaiting}
            </p>
            <p className="mt-3 text-sm text-bone/60">{t.since(fmtDate(a.createdAt, lang))}</p>
          </div>
          <figure>
            <div className="aspect-[4/3] overflow-hidden rounded-[4px] bg-forest">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={hero ?? '/zacapa/valley-1200.webp'} alt={hero ? speciesName(speciesKey, lang) : ''} className={`h-full w-full object-cover ${hero ? '' : 'opacity-70 grayscale-[30%]'}`} />
            </div>
            {!hero && <figcaption className="mt-3 font-mono text-[0.66rem] uppercase tracking-[0.14em] text-bone/50">{t.placeholderCap}</figcaption>}
          </figure>
        </header>

        {!planted && <p className="mt-12 max-w-2xl text-lg leading-relaxed text-bone/80">{t.waitingBody}</p>}

        {gps && (
          <section className="mt-12 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-bone/15 pt-6">
            <h2 className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-bone/60">{t.gps}</h2>
            <p className="font-display text-3xl tabular-nums">{gps}</p>
            <a className="story-link text-sm" href={`https://www.openstreetmap.org/?mlat=${a.latitude}&mlon=${a.longitude}#map=16/${a.latitude}/${a.longitude}`} target="_blank" rel="noopener noreferrer">
              {t.openMap} ↗
            </a>
          </section>
        )}

        <Chapters lang={lang} step={step} className="mt-16" />

        <section className="mt-16" aria-labelledby="updates">
          <h2 id="updates" className="font-display text-4xl">{t.updates}</h2>
          {a.updates.length === 0 ? (
            <p className="mt-4 text-bone/60">{t.noUpdates}</p>
          ) : (
            <ol className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {a.updates.map((u) => (
                <li key={u.id}>
                  {u.photoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={u.photoUrl} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-[4px] object-cover" />
                  )}
                  <p className="mt-3 font-mono text-[0.66rem] uppercase tracking-[0.14em] text-lime">{fmtDate(u.createdAt, lang)}</p>
                  {u.note && <p className="mt-2 leading-relaxed text-bone/80">{u.note}</p>}
                </li>
              ))}
            </ol>
          )}
        </section>

        <nav className="mt-16 flex flex-wrap gap-3 border-t border-bone/15 pt-8">
          {planted ? (
            <Link href={`/baum/${a.id}/urkunde?lang=${lang}`} className="story-cta">
              {t.certificate} →
            </Link>
          ) : (
            <p className="w-full text-sm text-bone/60">{t.certificateNote}</p>
          )}
          <Share label={t.share} text={t.shareText} />
          <Link href="/mi-bosque" className="story-ghost">
            {t.forest}
          </Link>
        </nav>
      </article>
    </StoryPage>
  );
}
