import type { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { JOURNEY } from '@/lib/journey-copy';
import { speciesName, toLang } from '@/lib/story-emails';
import StoryPage from '../../_components/story/story-page';
import { Photo } from '../../_components/story/motion';
import AcceptGift from './accept';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Ein Baum für dich · Quetz', robots: { index: false, follow: false } };

type Props = { params: { codigo: string }; searchParams: { lang?: string } };

export default async function GiftPage({ params, searchParams }: Props) {
  const code = decodeURIComponent(params.codigo).toUpperCase();
  const gift = /^[A-Z0-9-]{4,40}$/.test(code)
    ? await prisma.gift.findUnique({ where: { code }, select: { recipientName: true, senderEmail: true, senderUserId: true, message: true, species: true, quantity: true, status: true, language: true, activatedByUserId: true } })
    : null;
  const lang = toLang(searchParams.lang ?? gift?.language);
  const t = JOURNEY[lang].gift;
  const session = await getServerSession(authOptions);
  const signedIn = !!session?.user?.email;
  const sender = gift?.senderUserId ? await prisma.user.findUnique({ where: { id: gift.senderUserId }, select: { name: true } }) : null;
  const from = sender?.name?.split(' ')[0] || gift?.senderEmail?.split('@')[0] || 'Quetz';

  return (
    <StoryPage lang={lang}>
      <section className="mx-auto grid max-w-6xl gap-12 px-5 pb-24 sm:px-10 lg:grid-cols-[1.1fr_.9fr] lg:items-end">
        <div>
          <p className="font-mono text-[0.72rem] uppercase tracking-[0.18em] text-lime">{t.kicker}</p>
          {!gift ? (
            <h1 className="mt-5 font-display text-5xl">{t.notFound}</h1>
          ) : (
            <>
              <h1 className="mt-5 font-display text-[clamp(2.6rem,6.5vw,5.6rem)] font-normal leading-[0.95]">{t.title(gift.recipientName)}</h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-bone/80">{t.body(from, gift.quantity, speciesName(gift.species, lang))}</p>
              {gift.message && <blockquote className="mt-6 max-w-lg border-l-2 border-lime pl-5 font-display text-2xl italic">«{gift.message}»</blockquote>}
              <div className="mt-10">
                {gift.status === 'activated' ? (
                  <p className="text-lg text-maize">{t.used}</p>
                ) : (
                  <AcceptGift code={code} lang={lang} signedIn={signedIn} label={t.accept} loginNote={t.loginFirst} doneLabel={t.done} usedLabel={t.used} />
                )}
              </div>
            </>
          )}
        </div>
        <figure className="aspect-[4/5] overflow-hidden rounded-[4px]">
          <Photo name="canopy" alt="" className="h-full w-full object-cover" />
        </figure>
      </section>
    </StoryPage>
  );
}
