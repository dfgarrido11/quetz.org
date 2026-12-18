'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CONSENT_REOPEN_EVENT,
  DENIED_CONSENT,
  readConsent,
  writeConsent,
  type ConsentSettings,
} from '@/lib/consent';
import { useLanguage } from '@/lib/language-context';
import { toHomeLang, type HomeLang } from '@/lib/home-copy';

const TEXT: Record<HomeLang, {
  title: string; body: string; more: string; all: string; necessary: string; settings: string;
  save: string; nec: string; necD: string; ana: string; anaD: string; mkt: string; mktD: string; back: string;
}> = {
  de: {
    title: 'Cookies', body: 'Wir nutzen nur notwendige Cookies. Statistik und Werbung laden erst, wenn du zustimmst.', more: 'Datenschutz',
    all: 'Alle erlauben', necessary: 'Nur notwendige', settings: 'Auswählen', save: 'Auswahl speichern',
    nec: 'Notwendig', necD: 'Sprache, Login, Zahlung. Immer aktiv.', ana: 'Statistik', anaD: 'Google Analytics, um die Seite zu verbessern.',
    mkt: 'Marketing', mktD: 'Meta-Pixel für Werbung auf Facebook und Instagram.', back: 'Zurück',
  },
  es: {
    title: 'Cookies', body: 'Solo usamos cookies necesarias. Estadística y publicidad se cargan solo si aceptas.', more: 'Privacidad',
    all: 'Permitir todas', necessary: 'Solo necesarias', settings: 'Elegir', save: 'Guardar selección',
    nec: 'Necesarias', necD: 'Idioma, acceso, pago. Siempre activas.', ana: 'Estadística', anaD: 'Google Analytics, para mejorar la web.',
    mkt: 'Marketing', mktD: 'Píxel de Meta para anuncios en Facebook e Instagram.', back: 'Atrás',
  },
  en: {
    title: 'Cookies', body: 'We only use necessary cookies. Statistics and advertising load only if you agree.', more: 'Privacy',
    all: 'Allow all', necessary: 'Necessary only', settings: 'Choose', save: 'Save choice',
    nec: 'Necessary', necD: 'Language, login, payment. Always on.', ana: 'Statistics', anaD: 'Google Analytics, to improve the site.',
    mkt: 'Marketing', mktD: 'Meta Pixel for ads on Facebook and Instagram.', back: 'Back',
  },
};

function Toggle({ on, onClick, label, disabled }: { on: boolean; onClick?: () => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85A24] ${on ? 'bg-[#2F5D3A]' : 'bg-[#10261C]/20'} disabled:opacity-70`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
    </button>
  );
}

export default function CookieBanner() {
  const { language } = useLanguage();
  const t = TEXT[toHomeLang(language)];
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [consent, setConsent] = useState<ConsentSettings>(DENIED_CONSENT);

  useEffect(() => {
    const saved = readConsent();
    if (saved) {
      setConsent(saved);
    } else {
      const timer = setTimeout(() => setShowBanner(true), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  // Visitors must be able to withdraw consent as easily as they gave it
  // (Art. 7(3) DSGVO) — the footer link dispatches this.
  useEffect(() => {
    const reopen = () => {
      setConsent(readConsent() ?? DENIED_CONSENT);
      setShowSettings(true);
      setShowBanner(true);
    };
    window.addEventListener(CONSENT_REOPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_REOPEN_EVENT, reopen);
  }, []);

  const saveConsent = (settings: ConsentSettings) => {
    setConsent(settings);
    setShowBanner(false);
    setShowSettings(false);
    // Persists and notifies <GoogleAnalytics /> / <MetaPixel />, which mount
    // only once the matching category is granted.
    writeConsent(settings);
  };

  if (!showBanner) return null;

  const btn = 'min-h-[40px] rounded-full px-4 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85A24]';

  return (
    <div
      role="dialog"
      aria-label={t.title}
      className="fixed inset-x-3 bottom-3 z-[200] mx-auto max-w-[420px] rounded-2xl border border-[#10261C]/10 bg-[#FBF8F2] p-5 text-[#10261C] shadow-[0_20px_50px_-20px_rgba(16,38,28,0.45)] sm:inset-x-auto sm:left-5 sm:bottom-5"
    >
      {!showSettings ? (
        <>
          <p className="text-sm leading-relaxed text-[#46594E]">
            <strong className="font-semibold text-[#10261C]">{t.title}. </strong>
            {t.body}{' '}
            <Link href="/datenschutz" className="underline underline-offset-2 hover:text-[#10261C]">{t.more}</Link>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => saveConsent({ necessary: true, analytics: false, marketing: false })} className={`${btn} border border-[#10261C]/20 hover:border-[#10261C]/50`}>
              {t.necessary}
            </button>
            <button type="button" onClick={() => saveConsent({ necessary: true, analytics: true, marketing: true })} className={`${btn} bg-[#10261C] text-[#F4EFE5] hover:bg-[#1d3a2c]`}>
              {t.all}
            </button>
            <button type="button" onClick={() => setShowSettings(true)} className={`${btn} text-[#46594E] underline-offset-2 hover:underline`}>
              {t.settings}
            </button>
          </div>
        </>
      ) : (
        <>
          <ul className="space-y-4">
            <li className="flex items-start justify-between gap-4">
              <div><p className="text-sm font-semibold">{t.nec}</p><p className="text-xs text-[#46594E]">{t.necD}</p></div>
              <Toggle on label={t.nec} disabled />
            </li>
            <li className="flex items-start justify-between gap-4">
              <div><p className="text-sm font-semibold">{t.ana}</p><p className="text-xs text-[#46594E]">{t.anaD}</p></div>
              <Toggle on={consent.analytics} label={t.ana} onClick={() => setConsent((c) => ({ ...c, analytics: !c.analytics }))} />
            </li>
            <li className="flex items-start justify-between gap-4">
              <div><p className="text-sm font-semibold">{t.mkt}</p><p className="text-xs text-[#46594E]">{t.mktD}</p></div>
              <Toggle on={consent.marketing} label={t.mkt} onClick={() => setConsent((c) => ({ ...c, marketing: !c.marketing }))} />
            </li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" onClick={() => saveConsent(consent)} className={`${btn} bg-[#10261C] text-[#F4EFE5] hover:bg-[#1d3a2c]`}>{t.save}</button>
            <button type="button" onClick={() => setShowSettings(false)} className={`${btn} border border-[#10261C]/20`}>{t.back}</button>
          </div>
        </>
      )}
    </div>
  );
}
