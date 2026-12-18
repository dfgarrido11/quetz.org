import type { Metadata } from "next";
import HomeClient from "./_components/HomeClient";
import JsonLd from "./components/json-ld";
import { GIFT_PLAN, LOW_COST_TREE_PRICE_EUR, SUBSCRIPTION_PLANS } from "@/lib/plans";
import { HOME_COPY } from "@/lib/home-copy";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://quetz.org";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "QUETZ",
  url: SITE_URL,
  logo: `${SITE_URL}/logo-quetz-oficial.png`,
  email: "admin@quetz.org",
  description:
    "QUETZ: Bäume in Zacapa, Guatemala adoptieren oder verschenken. Gepflanzt und gepflegt von bezahlten Menschen vor Ort, mit Foto, GPS und Urkunde.",
  // LinkedIn omitted on purpose: the company URL 404s for anonymous requests,
  // and a sameAs that dead-ends weakens entity matching rather than helping it.
  // Mirrored in SOCIAL_LINKS in app/components/footer.tsx.
  sameAs: [
    "https://instagram.com/quetzorg",
    "https://facebook.com/quetz.org",
  ],
};

/**
 * Product + Offer for the three subscription plans, priced from lib/plans.ts
 * so the structured data cannot drift from what checkout actually charges.
 */
const productJsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "Baumpatenschaft in Zacapa, Guatemala",
  description:
    "Adoptiere einen Baum in Zacapa, Guatemala. Menschen vor Ort pflanzen und pflegen ihn bezahlt; du bekommst Foto, GPS-Position und Urkunde.",
  image: `${SITE_URL}/og-image.png`,
  brand: { "@type": "Brand", name: "QUETZ" },
  offers: [
  ...Object.values(SUBSCRIPTION_PLANS).map((plan) => ({
    "@type": "Offer",
    name: HOME_COPY.de.pricing.plans[plan.id].name,
    price: plan.priceMonthly.toFixed(2),
    priceCurrency: "EUR",
    availability: "https://schema.org/InStock",
    url: `${SITE_URL}/#preise`,
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price: plan.priceMonthly.toFixed(2),
      priceCurrency: "EUR",
      billingIncrement: 1,
      unitCode: "MON",
    },
  })),
  ...[
    { name: HOME_COPY.de.pricing.onceLow.name, price: LOW_COST_TREE_PRICE_EUR },
    { name: HOME_COPY.de.pricing.onceHigh.name, price: GIFT_PLAN.priceOnce },
  ].map((o) => ({
    "@type": "Offer",
    name: o.name,
    price: o.price.toFixed(2),
    priceCurrency: "EUR",
    availability: "https://schema.org/InStock",
    url: `${SITE_URL}/#preise`,
  })),
  ],
};

/** Mirrors the rendered FAQ so the answers are eligible for rich results. */
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_COPY.de.faq.items.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export default function Home() {
  return (
    <>
      <JsonLd data={organizationJsonLd} />
      <JsonLd data={productJsonLd} />
      <JsonLd data={faqJsonLd} />
      <HomeClient />
    </>
  );
}
