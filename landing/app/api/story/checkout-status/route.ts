export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * Thank-you page polls this until the webhook has created the trees.
 * The Checkout Session id is only known to the buyer (Stripe puts it in the
 * success URL), so it is enough to show them their own tree ids.
 */
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('session_id') ?? '';
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(id)) {
    return NextResponse.json({ error: 'bad id' }, { status: 400 });
  }
  const [trees, gift] = await Promise.all([
    prisma.adoption.findMany({
      where: { batchRef: id },
      orderBy: { batchIndex: 'asc' },
      select: { id: true, species: true },
      take: 50,
    }),
    prisma.gift.findUnique({ where: { stripeSessionId: id }, select: { recipientName: true, status: true, quantity: true } }),
  ]);
  const ready = trees.length > 0 || !!gift;
  return NextResponse.json(
    { ready, trees, gift: gift ? { recipientName: gift.recipientName, sent: gift.status === 'sent', quantity: gift.quantity } : null },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
