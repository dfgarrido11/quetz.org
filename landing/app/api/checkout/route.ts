export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import { PROJECT_METADATA, quetzPaymentIntentData } from "@/lib/stripe-project"

/**
 * One-off donations from the donation modal. The amount is the donor's choice,
 * so it is bounded here; every other purchase goes through /api/checkout/cart
 * or /api/checkout/shop, which price on the server. This route never takes a
 * product price from the browser.
 */
const MIN_DONATION_EUR = 1
const MAX_DONATION_EUR = 5000

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    if (body?.type !== "donation") {
      return NextResponse.json({ error: "Unsupported checkout type" }, { status: 400 })
    }
    const amount = Number(body.customAmount)
    if (!Number.isFinite(amount) || amount < MIN_DONATION_EUR || amount > MAX_DONATION_EUR) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 })
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2024-06-20",
    })
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: { name: "Spende · quetz.org" },
            unit_amount: Math.round(amount * 100),
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXTAUTH_URL}/mi-bosque?cart=success`,
      cancel_url: `${process.env.NEXTAUTH_URL}/`,
      customer_email: typeof body.email === "string" ? body.email : undefined,
      payment_intent_data: quetzPaymentIntentData({ type: "donation" }),
      metadata: {
        ...PROJECT_METADATA,
        type: "donation",
        ...(typeof body.language === "string" ? { language: body.language } : {}),
      },
    })

    return NextResponse.json({ url: session.url })
  } catch (error: unknown) {
    console.error("[Checkout] Error:", error)
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 })
  }
}
