'use client';

import { useEffect, type ReactNode } from 'react';
import { useLanguage } from '@/lib/language-context';
import SiteFooter from '../site/site-footer';
import { body, display, mono } from './fonts';
import StoryHeader from './story-header';

/** Shell for the pages after the purchase: same dark story look as the home page. */
export default function StoryPage({ children, lang }: { children: ReactNode; lang?: 'de' | 'es' | 'en' }) {
  const { language, setLanguage } = useLanguage();
  // A link in an email (?lang=) or the page's own data decides the language of header and footer too.
  // (?lang= itself is handled by LanguageProvider, whose effect runs after this one.)
  useEffect(() => {
    if (!lang || new URLSearchParams(window.location.search).get('lang')) return;
    const t = setTimeout(() => { if (lang !== language) setLanguage(lang); }, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  return (
    <div className={`story-root ${display.variable} ${body.variable} ${mono.variable} min-h-screen bg-night text-bone`}>
      <StoryHeader onAdopt={() => window.location.assign('/#preise')} />
      <main id="inhalt" className="pt-24 sm:pt-28">{children}</main>
      <div className="site-root">
        <SiteFooter />
      </div>
    </div>
  );
}
