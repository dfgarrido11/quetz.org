/**
 * Turns a paid Stripe event into real trees (Adoption rows) and the first chapter
 * of the customer's story. Idempotent: Stripe retries never create a second tree
 * or send a second welcome, because every tree is keyed by (batchRef, batchIndex).
 */
import type Stripe from 'stripe';
import { prisma } from './prisma';
import { resolvePlan } from './plans';
import { firstName, notifyTeam } from './team-notify';
import {
  sendGiftConfirmation,
  sendGiftToRecipient,
  sendMonthlyTrees,
  sendWelcome,
  toLang,
  type Lang,
} from './story-emails';

export interface FulfilResult {
  kind: 'trees' | 'gift' | 'skipped';
  created: number;
  adoptionIds: string[];
  duplicate?: boolean;
}

const MAX_TREES_PER_PAYMENT = 500;

async function userFor(email: string, name?: string | null) {
  const clean = email.trim().toLowerCase();
  return prisma.user.upsert({
    where: { email: clean },
    update: {},
    create: { email: clean, name: name || null },
  });
}

/** Parse the cart snapshot the checkout route stores: [{treeId, qty}]. */
export function parseCart(raw: string | undefined): { treeId: string | null; qty: number }[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    if (!Array.isArray(v)) return [];
    return v
      .map((i) => ({ treeId: typeof i?.treeId === 'string' ? i.treeId : null, qty: Math.max(1, Math.min(50, Number(i?.qty) || 1)) }))
      .slice(0, 20);
  } catch {
    return [];
  }
}

/** Create `species.length` trees for one payment; returns only the ones created now. */
export async function createTrees(opts: {
  userId: string;
  batchRef: string;
  species: (string | null)[];
  amountEach: number;
  language: Lang;
  giftId?: string;
}): Promise<{ ids: string[]; duplicate: boolean }> {
  const existing = await prisma.adoption.count({ where: { batchRef: opts.batchRef } });
  if (existing > 0) return { ids: [], duplicate: true };
  const rows = opts.species.slice(0, MAX_TREES_PER_PAYMENT).map((sp, i) => ({
    userId: opts.userId,
    batchRef: opts.batchRef,
    batchIndex: i,
    species: sp,
    amount: opts.amountEach,
    status: 'awaiting_planting',
    subscriptionStatus: 'active',
    language: opts.language,
    giftId: opts.giftId ?? null,
  }));
  await prisma.adoption.createMany({ data: rows, skipDuplicates: true });
  const created = await prisma.adoption.findMany({
    where: { batchRef: opts.batchRef },
    orderBy: { batchIndex: 'asc' },
    select: { id: true },
  });
  return { ids: created.map((c) => c.id), duplicate: false };
}

/* ---------------------------------------------------------------- checkout */

export async function fulfilCheckout(stripe: Stripe, session: Stripe.Checkout.Session): Promise<FulfilResult> {
  const md = session.metadata ?? {};
  const email = session.customer_details?.email ?? session.customer_email ?? '';
  const name = session.customer_details?.name ?? null;
  const lang = toLang(md.language);
  const amount = (session.amount_total ?? 0) / 100;
  if (!email) throw new Error('checkout without customer email: ' + session.id);

  if (md.isGift === 'true') return fulfilGift(session, email, name, lang, amount);

  const user = await userFor(email, name);

  if (session.mode === 'subscription') {
    const plan = resolvePlan(md.planId);
    if (!plan) throw new Error('unknown plan ' + md.planId);
    const qty = Math.max(1, Number(md.quantity) || 1);
    const perMonth = plan.treesPerMonth * qty;
    const subId = typeof session.subscription === 'string' ? session.subscription : session.subscription?.id;
    if (subId) {
      await prisma.subscription.upsert({
        where: { stripeSubscriptionId: subId },
        update: { status: 'active' },
        create: {
          userId: user.id,
          planId: plan.id,
          planName: plan.nameDe,
          treesPerMonth: perMonth,
          priceEurMonth: plan.priceMonthly * qty,
          stripeSubscriptionId: subId,
          stripeCustomerId: typeof session.customer === 'string' ? session.customer : session.customer?.id ?? null,
          status: 'active',
          currentPeriodStart: new Date(),
          totalTreesDelivered: perMonth,
          totalAmountPaid: amount,
        },
      });
      // Renewals carry what they need on the subscription itself.
      await stripe.subscriptions
        .update(subId, { metadata: { project: 'quetz', flow: 'story', planId: plan.id, quantity: String(qty), language: lang } })
        .catch((e: unknown) => console.error('[fulfil] could not tag subscription', subId, e));
    }
    const species = Array.from({ length: perMonth }, () => null);
    const { ids, duplicate } = await createTrees({ userId: user.id, batchRef: session.id, species, amountEach: amount / perMonth, language: lang });
    if (!duplicate && ids.length) {
      await sendWelcome({ to: email, name, lang, adoptionIds: ids, species: null, monthly: { treesPerMonth: perMonth, planName: plan.nameDe } })
        .catch((e: unknown) => console.error('[fulfil] welcome email failed', e));
      await notifyTeam({ kind: 'subscription', quantity: ids.length, species, forName: firstName(name), ref: session.id });
    }
    return { kind: 'trees', created: ids.length, adoptionIds: ids, duplicate };
  }

  // one-off trees
  const cart = parseCart(md.cartItems);
  const items = cart.length ? cart : [{ treeId: md.treeId ?? null, qty: Math.max(1, Number(md.quantity) || 1) }];
  const species = items.flatMap((i) => Array.from({ length: i.qty }, () => i.treeId));
  const { ids, duplicate } = await createTrees({ userId: user.id, batchRef: session.id, species, amountEach: amount / Math.max(1, species.length), language: lang });
  if (!duplicate && ids.length) {
    const one = new Set(species).size === 1 ? species[0] : null;
    await sendWelcome({ to: email, name, lang, adoptionIds: ids, species: one })
      .catch((e: unknown) => console.error('[fulfil] welcome email failed', e));
    await notifyTeam({ kind: 'one-off', quantity: ids.length, species, forName: firstName(name), ref: session.id });
  }
  return { kind: 'trees', created: ids.length, adoptionIds: ids, duplicate };
}

function giftCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return 'QZ-' + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

async function fulfilGift(session: Stripe.Checkout.Session, email: string, name: string | null, lang: Lang, amount: number): Promise<FulfilResult> {
  const md = session.metadata ?? {};
  const prior = await prisma.gift.findUnique({ where: { stripeSessionId: session.id } });
  if (prior) return { kind: 'gift', created: 0, adoptionIds: [], duplicate: true };
  const cart = parseCart(md.cartItems);
  const quantity = cart.reduce((s, i) => s + i.qty, 0) || Math.max(1, Number(md.quantity) || 1);
  const species = cart[0]?.treeId ?? md.treeId ?? null;
  const recipientEmail = (md.recipientEmail || '').trim().toLowerCase();
  const recipientName = md.recipientName || (lang === 'de' ? 'Du' : lang === 'es' ? 'Tú' : 'You');
  const sender = await userFor(email, name);
  const gift = await prisma.gift.create({
    data: {
      code: giftCode(),
      planId: 'gift',
      planName: md.planName || 'Tree gift',
      treesPerMonth: quantity,
      durationMonths: 0,
      amountEur: amount,
      senderUserId: sender.id,
      senderEmail: email,
      recipientName,
      recipientEmail: recipientEmail || email,
      occasion: md.occasion || 'otro',
      message: md.message || null,
      status: 'paid',
      stripeSessionId: session.id,
      species,
      quantity,
      language: lang,
    },
  });
  const senderName = name?.split(' ')[0] || email.split('@')[0];
  if (recipientEmail) {
    try {
      await sendGiftToRecipient({ to: recipientEmail, recipientName, senderName, message: md.message, lang, code: gift.code, species, quantity });
      await prisma.gift.update({ where: { id: gift.id }, data: { status: 'sent', sentAt: new Date() } });
    } catch (e: unknown) {
      console.error('[fulfil] gift email failed', e);
    }
  }
  await sendGiftConfirmation({ to: email, lang, recipientName, recipientEmail: recipientEmail || email, code: gift.code })
    .catch((e: unknown) => console.error('[fulfil] gift confirmation failed', e));
  await notifyTeam({ kind: 'gift', quantity, species: Array.from({ length: quantity }, () => species), forName: md.recipientName ? firstName(md.recipientName) : null, dedication: md.message || null, ref: session.id });
  return { kind: 'gift', created: 0, adoptionIds: [] };
}

/** Recipient accepts a gift: trees appear in their forest. Single use. */
export async function redeemGift(code: string, userId: string): Promise<{ ids: string[]; error?: 'not_found' | 'used' }> {
  const gift = await prisma.gift.findUnique({ where: { code } });
  if (!gift) return { ids: [], error: 'not_found' };
  if (gift.status === 'activated') {
    if (gift.activatedByUserId === userId) {
      const own = await prisma.adoption.findMany({ where: { giftId: gift.id }, select: { id: true } });
      return { ids: own.map((o) => o.id) };
    }
    return { ids: [], error: 'used' };
  }
  // claim atomically so two people can't redeem the same link
  const claimed = await prisma.gift.updateMany({
    where: { id: gift.id, status: { not: 'activated' } },
    data: { status: 'activated', activatedAt: new Date(), activatedByUserId: userId },
  });
  if (claimed.count === 0) return { ids: [], error: 'used' };
  const species = Array.from({ length: Math.max(1, gift.quantity) }, () => gift.species);
  const { ids } = await createTrees({
    userId,
    batchRef: 'gift:' + gift.id,
    species,
    amountEach: gift.amountEur / species.length,
    language: toLang(gift.language),
    giftId: gift.id,
  });
  return { ids };
}

/* ----------------------------------------------------------------- renewal */

export async function fulfilRenewal(invoice: Stripe.Invoice, subMeta: Record<string, string>): Promise<FulfilResult> {
  if (invoice.billing_reason !== 'subscription_cycle') return { kind: 'skipped', created: 0, adoptionIds: [] };
  // API version 2024-06-20 (what we call Stripe with) still has invoice.subscription.
  const rawSub = (invoice as unknown as { subscription?: string | { id: string } | null }).subscription;
  const subId = typeof rawSub === 'string' ? rawSub : rawSub?.id;
  if (!subId) return { kind: 'skipped', created: 0, adoptionIds: [] };
  const email = invoice.customer_email ?? '';
  const lang = toLang(subMeta.language);
  let sub = await prisma.subscription.findUnique({ where: { stripeSubscriptionId: subId } });
  if (!sub) {
    if (!email) throw new Error('renewal without email: ' + invoice.id);
    const plan = resolvePlan(subMeta.planId);
    if (!plan) throw new Error('renewal for unknown subscription ' + subId);
    const qty = Math.max(1, Number(subMeta.quantity) || 1);
    const user = await userFor(email, invoice.customer_name);
    sub = await prisma.subscription.create({
      data: { userId: user.id, planId: plan.id, planName: plan.nameDe, treesPerMonth: plan.treesPerMonth * qty, priceEurMonth: plan.priceMonthly * qty, stripeSubscriptionId: subId, status: 'active' },
    });
  }
  const amount = (invoice.amount_paid ?? 0) / 100;
  const n = Math.max(1, sub.treesPerMonth);
  const { ids, duplicate } = await createTrees({ userId: sub.userId, batchRef: invoice.id, species: Array.from({ length: n }, () => null), amountEach: amount / n, language: lang });
  if (!duplicate) {
    await prisma.subscription.update({
      where: { id: sub.id },
      data: { status: 'active', totalTreesDelivered: { increment: n }, totalAmountPaid: { increment: amount } },
    });
    const total = await prisma.adoption.count({ where: { userId: sub.userId, status: { not: 'cancelled' } } });
    const user = await prisma.user.findUnique({ where: { id: sub.userId } });
    if (user?.email) {
      await sendMonthlyTrees({ to: user.email, lang, count: ids.length, total }).catch((e: unknown) => console.error('[fulfil] monthly email failed', e));
    }
    await notifyTeam({ kind: 'renewal', quantity: ids.length, species: Array.from({ length: ids.length }, () => null), forName: firstName(user?.name), ref: invoice.id });
  }
  return { kind: 'trees', created: ids.length, adoptionIds: ids, duplicate };
}
