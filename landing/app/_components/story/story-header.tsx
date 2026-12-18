'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Logo } from './logo';
import { useLanguage } from '@/lib/language-context';
import { HOME_COPY, toHomeLang } from '@/lib/home-copy';
import type { Language } from '@/lib/translations';

const LANGS: { code: Language; label: string }[] = [
  { code: 'de', label: 'DE' },
  { code: 'es', label: 'ES' },
  { code: 'en', label: 'EN' },
];

function Langs({ className = '' }: { className?: string }) {
  const { language, setLanguage } = useLanguage();
  return (
    <div className={`flex items-center gap-1 ${className}`} role="group" aria-label="Sprache / Idioma / Language">
      {LANGS.map((l, i) => (
        <span key={l.code} className="flex items-center">
          {i > 0 && <span className="px-1 opacity-40" aria-hidden>·</span>}
          <button
            type="button"
            lang={l.code}
            aria-pressed={language === l.code}
            onClick={() => setLanguage(l.code)}
            className={`min-h-[44px] min-w-[32px] rounded px-1 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${
              language === l.code ? 'opacity-100' : 'opacity-60 hover:opacity-100'
            }`}
          >
            {l.label}
          </button>
        </span>
      ))}
    </div>
  );
}

/**
 * Transparent over the hero, then a dark glass bar. Same links and CTA as the
 * rest of the site so nobody has to learn a second menu.
 */
export default function StoryHeader({ onAdopt }: { onAdopt: () => void }) {
  const { language } = useLanguage();
  const c = HOME_COPY[toHomeLang(language)].nav;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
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
    { href: '#boden', label: c.how },
    { href: '#preise', label: c.prices },
    { href: '#verschenken', label: c.gift },
    { href: '/firmengeschenk', label: c.companies },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 text-bone transition-[background-color,backdrop-filter] duration-500 ${
        scrolled || open ? 'bg-night/70 backdrop-blur-xl' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 items-center justify-between gap-6 px-5 sm:h-20 sm:px-10">
        <Link href="/" className="block" aria-label="Quetz – Startseite">
          <Logo className="h-9 w-auto sm:h-11" label="quetz" />
        </Link>
        <nav aria-label="Hauptnavigation" className="hidden items-center gap-9 text-[0.8rem] uppercase tracking-[0.12em] lg:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="story-link">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-6 text-[0.8rem] tracking-[0.12em] lg:flex">
          <Langs />
          <button type="button" onClick={onAdopt} className="story-pill">
            {c.cta}
          </button>
        </div>
        <button
          type="button"
          className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full lg:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-bone"
          aria-label={open ? c.close : c.menu}
          aria-expanded={open}
          aria-controls="story-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <div id="story-menu" className="fixed inset-x-0 bottom-0 top-16 flex flex-col bg-night px-6 pb-10 pt-6 lg:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="border-b border-bone/15 py-5 font-display text-4xl">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="mt-auto flex flex-col gap-5">
            <Langs className="text-sm tracking-[0.12em]" />
            <button
              type="button"
              className="story-pill justify-center py-4 text-base"
              onClick={() => {
                setOpen(false);
                onAdopt();
              }}
            >
              {c.cta}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
