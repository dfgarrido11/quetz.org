export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { siteUrl } from '@/lib/story-emails';

/** Stripe customer portal for the signed-in customer (manage / cancel the monthly plan). */
export async function POST() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.toLowerCase();
  if (!email) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const sub = await prisma.subscription.findFirst({
    where: { user: { email }, status: 'active', stripeCustomerId: { not: null } },
    select: { stripeCustomerId: true },
  });
  if (!sub?.stripeCustomerId) return NextResponse.json({ url: null });
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' as Stripe.LatestApiVersion });
    const portal = await stripe.billingPortal.sessions.create({ customer: sub.stripeCustomerId, return_url: `${siteUrl()}/mi-bosque` });
    return NextResponse.json({ url: portal.url });
  } catch (e: unknown) {
    console.error('[portal] could not open customer portal', e);
    return NextResponse.json({ url: null });
  }
}
