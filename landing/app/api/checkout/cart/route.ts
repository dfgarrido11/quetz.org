export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import { PROJECT_METADATA, quetzPaymentIntentData, quetzSubscriptionData } from "@/lib/stripe-project"
import { giftPriceFor, resolvePlan } from "@/lib/plans"

const MAX_QTY = 50

export async function POST(req: NextRequest) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2024-06-20",
  })
  try {
    const body = await req.json()
    const { items, recipientName, recipientEmail, occasion, message, senderEmail, language } = body
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "No items provided" }, { status: 400 })
    }

    // Stripe does NOT allow mixing subscription and one-time items in the same session.
    const subscriptionItems = items.filter((i: any) => i.planId || i.type === 'subscription')
    const oneTimeItems = items.filter((i: any) => !i.planId && i.type !== 'subscription')
    const isSubscription = subscriptionItems.length > 0
    // If mixed cart: process subscriptions first (safety net; UI should prevent this)
    const itemsToProcess = isSubscription ? subscriptionItems : oneTimeItems
    const hasGift = itemsToProcess.some((i: any) => i.isGift === true)

    // Validate plan, quantity and allowedSpecies per item
    for (const item of itemsToProcess) {
      const planId = item.planId as string | undefined
      const treeId = item.treeId as string | undefined
      const quantity = Number(item.quantity ?? 1)
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QTY) {
        return NextResponse.json({ error: "Invalid quantity" }, { status: 400 })
      }
      if (isSubscription && !resolvePlan(planId)) {
        return NextResponse.json({ error: "Unknown plan" }, { status: 400 })
      }
      if (planId && treeId) {
        const plan = resolvePlan(planId)
        if (plan?.allowedSpecies && !plan.allowedSpecies.includes(treeId)) {
          return NextResponse.json(
            { error: `Species '${treeId}' is not allowed for plan '${planId}'. Allowed: ${plan.allowedSpecies.join(", ")}` },
            { status: 400 }
          )
        }
      }
    }

    const lineItems = itemsToProcess.map((item: any) => {
      const priceData: any = {
        currency: "eur",
        product_data: { name: item.name || item.planName || item.treeName || "Árbol quetz.org" },
        // Every price is set on the server, never from the price the browser sends:
        // plans from SUBSCRIPTION_PLANS, one-off trees 10 € pino/ciprés, 25 € the rest.
        unit_amount: Math.round(
          (isSubscription ? resolvePlan(item.planId)!.priceMonthly : giftPriceFor(item.treeId)) * 100
        ),
      }
      if (isSubscription) {
        priceData.recurring = { interval: "month" }
      }
      return { price_data: priceData, quantity: Number(item.quantity ?? 1) }
    })

    const metadata: Record<string, string> = { ...PROJECT_METADATA, flow: "story" }
    if (language) metadata.language = language

    // Pass purchase details for webhook DB record creation
    const firstItem = itemsToProcess[0]
    if (firstItem) {
      if (firstItem.planId) metadata.planId = firstItem.planId
      if (firstItem.treeId) metadata.treeId = firstItem.treeId
      if (firstItem.planName || firstItem.treeName) metadata.planName = firstItem.planName || firstItem.treeName || ''
      if (firstItem.treesPerMonth) metadata.treesPerMonth = String(firstItem.treesPerMonth)
      const totalQty = itemsToProcess.reduce((s: number, i: any) => s + (i.quantity || 1), 0)
      metadata.quantity = String(totalQty)
    }

    // Full cart as backup for webhook tree resolution (Stripe limit: 500 chars/value)
    const cartSnapshot = JSON.stringify(
      itemsToProcess.map((i: any) => ({ treeId: i.treeId || i.planId || null, qty: i.quantity || 1 }))
    )
    if (cartSnapshot.length <= 500) metadata.cartItems = cartSnapshot

    if (hasGift) {
      metadata.isGift = "true"
      if (recipientName) metadata.recipientName = recipientName
      if (recipientEmail) metadata.recipientEmail = recipientEmail
      if (occasion) metadata.occasion = occasion
      if (message) metadata.message = message
      if (senderEmail) metadata.senderEmail = senderEmail
    }

    const session = await stripe.checkout.sessions.create({
      mode: isSubscription ? "subscription" : "payment",
      line_items: lineItems,
      // /danke works without an account; /mi-bosque sent guests to the login page.
      success_url: `${process.env.NEXTAUTH_URL}/danke?session_id={CHECKOUT_SESSION_ID}${hasGift ? "&gift=1" : ""}${["de", "es", "en"].includes(String(language)) ? `&lang=${language}` : ""}`,
      cancel_url: `${process.env.NEXTAUTH_URL}${body.returnTo === "home" ? "/#preise" : "/carrito"}`,
      metadata,
      ...(isSubscription
        ? { subscription_data: { metadata: { ...quetzSubscriptionData().metadata, flow: "story", planId: String(firstItem?.planId ?? ""), quantity: metadata.quantity ?? "1", ...(language ? { language: String(language) } : {}) } } }
        : { payment_intent_data: quetzPaymentIntentData() }),
    })

    return NextResponse.json({ url: session.url })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}