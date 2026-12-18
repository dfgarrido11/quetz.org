import type { Metadata } from 'next';
import './globals.css';
import Providers from './providers';
import GoogleAnalytics from './components/google-analytics';
import MetaPixel from './components/meta-pixel';
import CookieBanner from './components/cookie-banner';
import { body as bodyFont, display as displayFont } from './_components/site/fonts';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://quetz.org';
  const googleVerification = process.env.GOOGLE_SITE_VERIFICATION;

  return {
    title: {
      default: 'QUETZ – Einen echten Baum in Guatemala adoptieren, mit Foto und GPS',
      template: '%s | QUETZ',
    },
    description: 'Adoptiere oder verschenke einen Baum in Zacapa, Guatemala. Menschen vor Ort pflanzen und pflegen ihn bezahlt. Mit Foto, GPS und Urkunde. Ab 5 € im Monat.',
    keywords: [
      'Bäume adoptieren', 'Baum adoptieren Deutschland', 'nachhaltige Geschenke',
      'Aufforstung Guatemala', 'Baum verschenken', 'Firmengeschenk Bäume',
      'soziale Projekte Guatemala', 'Schule bauen spenden', 'Impact Investing'
    ],
    metadataBase: new URL(baseUrl),
    alternates: {
      languages: {
        'de': baseUrl,
        'es': `${baseUrl}?lang=es`,
        'en': `${baseUrl}?lang=en`,
      },
    },
    icons: {
      icon: [
        { url: '/favicon.png', sizes: '32x32', type: 'image/png' },
        { url: '/favicon-48.png', sizes: '48x48', type: 'image/png' },
        { url: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
      shortcut: '/favicon.ico',
      apple: '/apple-touch-icon.png',
    },
    openGraph: {
      title: 'QUETZ – Ein echter Baum in Guatemala. Mit Foto und GPS.',
      description: 'Menschen in Zacapa pflanzen und pflegen deinen Baum, bezahlt. Du siehst ihn mit Foto und GPS. Ab 5 € im Monat.',
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'QUETZ - Bäume adoptieren in Guatemala' }],
      type: 'website',
      locale: 'de_DE',
      siteName: 'QUETZ',
    },
    twitter: {
      card: 'summary_large_image',
      title: 'QUETZ – Ein echter Baum in Guatemala',
      description: 'Menschen in Zacapa pflanzen und pflegen deinen Baum, bezahlt. Mit Foto und GPS.',
      images: ['/og-image.png'],
      creator: '@quetz_org',
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    ...(googleVerification ? { verification: { google: googleVerification } } : {}),
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de" className={`${bodyFont.variable} ${displayFont.variable}`} suppressHydrationWarning>
      <head>
        {/* framer-motion inlines `opacity: 0` into the server HTML, so every
            animated section stays invisible until React hydrates — without JS
            the whole page renders blank. This restores it for no-JS visitors
            and crawlers. See `.reveal` in globals.css for the per-section fix. */}
        <noscript>
          <style
            dangerouslySetInnerHTML={{
              __html: '[style*="opacity:0"],[style*="opacity: 0"],.reveal-wipe,.rise{opacity:1!important;transform:none!important;clip-path:none!important}',
            }}
          />
        </noscript>
      </head>
      <body className="bg-quetz-cream">
        <Providers>
          {children}
          <CookieBanner />
        </Providers>
        <GoogleAnalytics />
        <MetaPixel />
      </body>
    </html>
  );
}
