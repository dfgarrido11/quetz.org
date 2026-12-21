import type { Metadata } from "next";
import JsonLd from "../components/json-ld";

export const metadata: Metadata = {
  title: "Firmengeschenk | Bäume adoptieren für Ihr Team",
  description:
    "Das Firmengeschenk, das wächst. Adoptieren Sie echte Bäume in Zacapa, Guatemala für Ihr Team. Ab 99€ für 10 Bäume. Mit Urkunde pro Person und Rechnung.",
  keywords: [
    "Firmengeschenk nachhaltig",
    "Mitarbeitergeschenk Bäume",
    "nachhaltige Firmengeschenke",
    "Baum adoptieren Unternehmen",
    "Firmengeschenk mit Impact",
    "Sachbezug Mitarbeiter",
    "Weihnachtsgeschenk Firma nachhaltig",
    "Teamgeschenk nachhaltig",
    "CSR Geschenk",
    "Baumadoption Firma",
  ],
  alternates: { canonical: "/firmengeschenk" },
  openGraph: {
    url: "https://quetz.org/firmengeschenk",
    title: "Firmengeschenk | Bäume adoptieren für Ihr Team | QUETZ",
    description:
      "Adoptieren Sie echte Bäume in Guatemala als Firmengeschenk. Ab 99€. Mit einer Urkunde pro Person.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "QUETZ Firmengeschenk - Bäume adoptieren",
      },
    ],
    type: "website",
    locale: "de_DE",
    siteName: "QUETZ",
  },
};

const productJsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "Firmengeschenk Baumpakete",
  description:
    "Echte Bäume in Zacapa, Guatemala als Firmengeschenk. Mit einer Urkunde pro Person. Foto und GPS-Punkt, sobald die Bäume gepflanzt sind.",
  brand: { "@type": "Brand", name: "QUETZ" },
  image: "https://quetz.org/og-image.png",
  offers: [
    {
      "@type": "Offer",
      name: "Klein (10 Bäume)",
      price: "99",
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      url: "https://quetz.org/firmengeschenk",
    },
    {
      "@type": "Offer",
      name: "Medium (25 Bäume)",
      price: "229",
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      url: "https://quetz.org/firmengeschenk",
    },
    {
      "@type": "Offer",
      name: "Groß (50 Bäume)",
      price: "449",
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      url: "https://quetz.org/firmengeschenk",
    },
    {
      "@type": "Offer",
      name: "XL (100 Bäume)",
      price: "849",
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      url: "https://quetz.org/firmengeschenk",
    },
  ],
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Ist das steuerlich absetzbar?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Das hängt davon ab, wem Sie die Bäume schenken und wie. Sie erhalten von uns eine Rechnung. Die Einordnung klären Sie bitte mit Ihrer Steuerberatung.",
      },
    },
    {
      "@type": "Question",
      name: "Wann kommen die Urkunden?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Als PDF, in der Regel innerhalb von 5 Werktagen, nachdem wir die Namen haben. Foto und GPS-Punkt folgen nach der Pflanzung.",
      },
    },
    {
      "@type": "Question",
      name: "Können wir unser Logo auf die Urkunde setzen?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Ja, ab dem Medium-Paket (25 Bäume), auf Wunsch mit einer persönlichen Nachricht.",
      },
    },
    {
      "@type": "Question",
      name: "Was passiert, wenn ein Baum nicht überlebt?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Geht ein Baum ein, pflanzen wir auf unsere Kosten nach.",
      },
    },
    {
      "@type": "Question",
      name: "Gibt es eine Rechnung für die Buchhaltung?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Ja, Sie erhalten eine Rechnung per E-Mail.",
      },
    },
    {
      "@type": "Question",
      name: "Wo genau werden die Bäume gepflanzt?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "In Zacapa, Guatemala. Den genauen GPS-Punkt schicken wir Ihnen, sobald die Bäume gepflanzt sind.",
      },
    },
    {
      "@type": "Question",
      name: "Kann ich die Bäume auch als Kundengeschenk nutzen?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Ja. Zum Beispiel zum Neujahr, zu einem Jubiläum oder als Dankeschön nach einem Projekt.",
      },
    },
  ],
};

export default function FirmengeschenkLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLd data={productJsonLd} />
      <JsonLd data={faqJsonLd} />
      {children}
    </>
  );
}
