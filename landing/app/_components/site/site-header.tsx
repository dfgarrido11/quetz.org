'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '@/lib/language-context';
import { HOME_COPY, toHomeLang, type HomeLang } from '@/lib/home-copy';

const LANGS: { code: HomeLang; label: string }[] = [
  { code: 'de', label: 'DE' },
  { code: 'es', label: 'ES' },
  { code: 'en', label: 'EN' },
];

export function LanguageSwitch({ className = '' }: { className?: string }) {
  const { language, setLanguage } = useLanguage();
  const current = toHomeLang(language);
  return (
    <div role="group" aria-label="Sprache / Idioma / Language" className={`flex items-center rounded-full border border-ink/15 p-0.5 ${className}`}>
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          onClick={() => setLanguage(l.code)}
          aria-pressed={current === l.code}
          className={`rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide transition focus:outline-none focus-visible:ring-2 focus-visible:ring-clay ${
            current === l.code ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink'
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

export function Wordmark() {
  return (
    <Link href="/" className="flex items-center gap-2 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-clay" aria-label="QUETZ – Startseite">
      <Image src="/logo-quetz-icon.png" alt="" width={34} height={34} className="h-8 w-8 object-contain" priority />
      <span className="font-display text-[1.35rem] font-semibold tracking-tight text-ink">quetz</span>
    </Link>
  );
}

/**
 * The one header of the site. On the home page the links are anchors; on any
 * other page they point back to the home sections.
 */
export default function SiteHeader({ onAdopt }: { onAdopt?: () => void }) {
  const { language } = useLanguage();
  const c = HOME_COPY[toHomeLang(language)].nav;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const links = [
    { href: '/#so-gehts', label: c.how },
    { href: '/#preise', label: c.prices },
    { href: '/#verschenken', label: c.gift },
    { href: '/firmengeschenk', label: c.companies },
  ];

  const cta = onAdopt ? (
    <button type="button" onClick={onAdopt} className="btn-primary">
      {c.cta}
    </button>
  ) : (
    <Link href="/#preise" className="btn-primary">
      {c.cta}
    </Link>
  );

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,box-shadow] duration-300 ${
        scrolled ? 'bg-paper/90 shadow-[0_1px_0_rgba(16,38,28,0.08)] backdrop-blur-md' : 'bg-paper'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:h-[72px] sm:px-8">
        <Wordmark />
        <nav aria-label="Hauptnavigation" className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="nav-link">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <LanguageSwitch />
          {cta}
        </div>
        <button
          type="button"
          className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-ink md:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-clay"
          aria-label={open ? c.close : c.menu}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-16 z-40 flex flex-col bg-paper px-6 pb-8 pt-4 md:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="border-b border-ink/10 py-4 font-display text-2xl text-ink"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto flex flex-col gap-4">
            <LanguageSwitch className="self-start" />
            <div onClick={() => setOpen(false)} className="[&>*]:w-full">
              {cta}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
