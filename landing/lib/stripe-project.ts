/**
 * Quetz charges through the shared Buddi Agency Stripe account (decision 17.12.2026).
 * Every Checkout Session is tagged so Quetz revenue can be filtered out, and one-off
 * card payments carry a statement suffix so the buyer recognises the charge.
 */
export const PROJECT_METADATA = { project: "quetz" } as const

/** Card statement suffix (Stripe: max 22 chars with the account prefix, latin letters only). */
export const STATEMENT_SUFFIX = "QUETZ"

/** payment_intent_data for one-off payments (mode "payment"). */
export function quetzPaymentIntentData(extra: Record<string, string> = {}) {
  return {
    statement_descriptor_suffix: STATEMENT_SUFFIX,
    metadata: { ...extra, ...PROJECT_METADATA },
  }
}

/** subscription_data for recurring payments (mode "subscription"). */
export function quetzSubscriptionData() {
  return { metadata: { ...PROJECT_METADATA } }
}

/** True when Stripe metadata marks the object as a Quetz payment. */
export function isQuetzMetadata(metadata: Record<string, string> | null | undefined): boolean {
  return metadata?.project === PROJECT_METADATA.project
}
