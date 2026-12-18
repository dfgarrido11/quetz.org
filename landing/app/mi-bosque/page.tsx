import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { JOURNEY } from '@/lib/journey-copy';
import { speciesName, toLang } from '@/lib/story-emails';
import StoryPage from '../_components/story/story-page';
import ForestActions from './forest-actions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Mein Wald · Quetz', robots: { index: false, follow: false } };

export default async function MyForest({ searchParams }: { searchParams: { lang?: string } }) {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.toLowerCase();
  if (!email) redirect('/auth/login?redirect=/mi-bosque');
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  const [trees, subs] = user
    ? await Promise.all([
        prisma.adoption.findMany({
          where: { userId: user.id, status: { not: 'cancelled' } },
          orderBy: { createdAt: 'desc' },
          take: 500,
          select: { id: true, species: true, plantedAt: true, language: true, tree: { select: { species: true } }, updates: { where: { photoUrl: { not: null } }, orderBy: { createdAt: 'desc' }, take: 1, select: { photoUrl: true } } },
        }),
        prisma.subscription.findMany({ where: { userId: user.id, status: { in: ['active', 'cancelling'] } }, select: { id: true, treesPerMonth: true, stripeCustomerId: true } }),
      ])
    : [[], []];
  const lang = toLang(searchParams.lang ?? trees[0]?.language);
  const t = JOURNEY[lang].forest;
  const planted = trees.filter((x) => x.plantedAt).length;

  return (
    <StoryPage>
      <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-10">
        <p className="font-mono text-[0.72rem] uppercase tracking-[0.18em] text-lime">{t.kicker}</p>
        <h1 className="mt-5 font-display text-[clamp(3rem,8vw,7rem)] font-normal leading-[0.9]">{trees.length ? t.title(trees.length) : '—'}</h1>
        {trees.length > 0 && (
          <p className="mt-4 font-mono text-[0.75rem] uppercase tracking-[0.14em] text-bone/70">
            {planted} {t.planted} · {trees.length - planted} {t.waiting}
          </p>
        )}
        {trees.length === 0 && <p className="mt-6 max-w-xl text-lg text-bone/80">{t.empty}</p>}

        {subs.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center gap-4 rounded-[4px] border border-bone/20 p-5">
            <p>
              <span className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-bone/60">{t.plan}</span>
              <br />
              {t.perMonth(subs.reduce((s, x) => s + x.treesPerMonth, 0))}
            </p>
            <ForestActions cancelLabel={t.cancel} signOutLabel={t.signOut} portal />
          </div>
        )}

        <ul className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {trees.map((x, i) => {
            const photo = x.updates[0]?.photoUrl;
            return (
              <li key={x.id}>
                <Link href={`/baum/${x.id}?lang=${lang}`} className="group block focus:outline-none">
                  <div className="aspect-square overflow-hidden rounded-[4px] bg-forest">
                    {photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photo} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    ) : (
                      <div className="grid h-full place-items-center font-display text-6xl text-bone/25">{trees.length - i}</div>
                    )}
                  </div>
                  <p className="mt-3 font-display text-2xl group-focus-visible:underline">{x.species || x.tree?.species ? speciesName(x.species ?? x.tree?.species, lang) : JOURNEY[lang].tree.unnamed}</p>
                  <p className="font-mono text-[0.66rem] uppercase tracking-[0.14em] text-bone/60">
                    <span className={`mr-2 inline-block h-2 w-2 rounded-full ${x.plantedAt ? 'bg-lime' : 'bg-maize'}`} aria-hidden />
                    {x.plantedAt ? t.planted : t.waiting}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-16 flex flex-wrap gap-3 border-t border-bone/15 pt-8">
          <Link href="/#preise" className="story-cta">{t.adopt} →</Link>
          {subs.length === 0 && <ForestActions signOutLabel={t.signOut} />}
        </div>
      </section>
    </StoryPage>
  );
}
