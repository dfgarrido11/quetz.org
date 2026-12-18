export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { prisma } from '@/lib/prisma';
import { toLang } from '@/lib/story-emails';
import { sendAnniversary, sendChapterTwo, sendGiftReminder } from '@/lib/story-emails-later';

const DAY = 86_400_000;
const MAX_PER_RUN = 200;

function authorised(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  const got = req.headers.get('authorization')?.replace(/^Bearer /, '') ?? '';
  if (!secret || got.length !== secret.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(secret));
}

/** Claims (kind, ref) first, so two runs at once never send the same email twice. */
async function claim(kind: string, ref: string, to: string): Promise<boolean> {
  try {
    await prisma.emailLog.create({ data: { kind, ref, to } });
    return true;
  } catch {
    return false; // unique (kind, ref): already sent or being sent
  }
}

async function release(kind: string, ref: string) {
  await prisma.emailLog.deleteMany({ where: { kind, ref } }).catch(() => undefined);
}

/**
 * POST /api/cron/story-emails  (Authorization: Bearer $CRON_SECRET), once a day.
 * ?dry=1 counts what would go out without sending.
 */
export async function POST(req: NextRequest) {
  if (!authorised(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const dry = req.nextUrl.searchParams.get('dry') === '1';
  const now = Date.now();
  const out = { chapter2: 0, gift_reminder: 0, anniversary: 0, failed: 0 };
  let budget = MAX_PER_RUN;

  const run = async (kind: keyof typeof out, ref: string, to: string, send: () => Promise<void>) => {
    if (budget <= 0) return;
    if (dry) { out[kind]++; budget--; return; }
    if (!(await claim(kind, ref, to))) return;
    budget--;
    try {
      await send();
      out[kind]++;
    } catch (e: unknown) {
      out.failed++;
      await release(kind, ref);
      console.error('[cron/story-emails]', kind, ref, e instanceof Error ? e.message : e);
    }
  };

  // Chapter 2: purchases 3–14 days old whose trees are all still waiting. One email per purchase.
  const waiting = await prisma.adoption.findMany({
    where: { status: 'awaiting_planting', batchRef: { not: null }, giftId: null, createdAt: { lte: new Date(now - 3 * DAY), gte: new Date(now - 14 * DAY) } },
    select: { id: true, batchRef: true, language: true, user: { select: { email: true, name: true } } },
    orderBy: { createdAt: 'asc' },
    take: 1000,
  });
  const batches = new Map<string, typeof waiting>();
  for (const a of waiting) batches.set(a.batchRef!, [...(batches.get(a.batchRef!) ?? []), a]);
  for (const [ref, trees] of batches) {
    const done = await prisma.emailLog.findUnique({ where: { kind_ref: { kind: 'chapter2', ref } } });
    const to = trees[0].user?.email;
    if (done || !to) continue;
    await run('chapter2', ref, to, () => sendChapterTwo({ to, lang: toLang(trees[0].language), name: trees[0].user?.name, count: trees.length, adoptionIds: trees.map((t) => t.id) }));
  }

  // Gift reminder: sent 7–30 days ago, not accepted yet. Only once.
  const gifts = await prisma.gift.findMany({
    where: { status: 'sent', activatedByUserId: null, sentAt: { lte: new Date(now - 7 * DAY), gte: new Date(now - 30 * DAY) } },
    select: { id: true, code: true, recipientName: true, recipientEmail: true, senderEmail: true, senderUserId: true, language: true },
    take: 500,
  });
  for (const g of gifts) {
    if (!g.recipientEmail || g.recipientEmail === g.senderEmail) continue;
    if (await prisma.emailLog.findUnique({ where: { kind_ref: { kind: 'gift_reminder', ref: g.id } } })) continue;
    const sender = g.senderUserId ? await prisma.user.findUnique({ where: { id: g.senderUserId }, select: { name: true } }) : null;
    const senderName = sender?.name?.split(' ')[0] || g.senderEmail.split('@')[0];
    await run('gift_reminder', g.id, g.recipientEmail, () => sendGiftReminder({ to: g.recipientEmail, lang: toLang(g.language), recipientName: g.recipientName, senderName, code: g.code }));
  }

  // One year in the ground: planted 365–372 days ago.
  const yearOld = await prisma.adoption.findMany({
    where: { plantedAt: { lte: new Date(now - 365 * DAY), gte: new Date(now - 372 * DAY) }, status: { not: 'cancelled' } },
    select: { id: true, plantedAt: true, lastPhotoUrl: true, language: true, user: { select: { email: true } } },
    take: 500,
  });
  for (const a of yearOld) {
    const to = a.user?.email;
    if (!to || (await prisma.emailLog.findUnique({ where: { kind_ref: { kind: 'anniversary', ref: a.id } } }))) continue;
    await run('anniversary', a.id, to, () => sendAnniversary({ to, lang: toLang(a.language), adoptionId: a.id, photoUrl: a.lastPhotoUrl, plantedAt: a.plantedAt! }));
  }

  return NextResponse.json({ ok: true, dry, sent: out });
}
