'use client';

import Link from 'next/link';
import { Instagram, Mail } from 'lucide-react';
import { useLanguage } from '@/lib/language-context';
import { HOME_COPY, toHomeLang } from '@/lib/home-copy';
import { reopenConsentBanner } from '@/lib/consent';
import { Wordmark, LanguageSwitch } from './site-header';

const CONTACT_EMAIL = 'admin@quetz.org';

export default function SiteFooter() {
  const { language } = useLanguage();
  const f = HOME_COPY[toHomeLang(language)].footer;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-ink/10 bg-paper-deep/70">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-xs leading-relaxed text-ink-soft">{f.tagline}</p>
          <div className="mt-6 flex items-center gap-4">
            <LanguageSwitch />
            <a href="https://instagram.com/quetzorg" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="text-ink-soft transition hover:text-ink">
              <Instagram className="h-5 w-5" />
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`} aria-label={f.contact} className="text-ink-soft transition hover:text-ink">
              <Mail className="h-5 w-5" />
            </a>
          </div>
        </div>
        <ul className="space-y-3 text-[0.95rem]">
          <li><Link className="text-ink-soft hover:text-ink" href="/transparencia">{f.transparency}</Link></li>
          <li><Link className="text-ink-soft hover:text-ink" href="/blog">{f.blog}</Link></li>
          <li><Link className="text-ink-soft hover:text-ink" href="/shop">{f.shop}</Link></li>
          <li><Link className="text-ink-soft hover:text-ink" href="/mi-bosque">{f.login}</Link></li>
        </ul>
        <ul className="space-y-3 text-[0.95rem]">
          <li><Link className="text-ink-soft hover:text-ink" href="/impressum">{f.imprint}</Link></li>
          <li><Link className="text-ink-soft hover:text-ink" href="/datenschutz">{f.privacy}</Link></li>
          <li><Link className="text-ink-soft hover:text-ink" href="/agb">{f.terms}</Link></li>
          <li>
            <button type="button" onClick={reopenConsentBanner} className="text-ink-soft hover:text-ink">
              {f.cookies}
            </button>
          </li>
          <li><a className="text-ink-soft hover:text-ink" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>
        </ul>
      </div>
      <div className="border-t border-ink/10">
        <p className="mx-auto max-w-6xl px-5 py-6 text-xs text-ink-faint sm:px-8">© {year} QUETZ</p>
      </div>
    </footer>
  );
}
