"use client";

import { useCallback, useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { HOME_COPY, toHomeLang } from "@/lib/home-copy";
import SiteHeader from "./site/site-header";
import SiteFooter from "./site/site-footer";
import AdoptSheet from "./site/adopt-sheet";
import { Faq, GiftBand, Hero, HowItWorks, MoneySplit, Pricing, Proof, type SheetPreset } from "./site/sections";
import JourneyMapSection from "../components/journey-map-section";
import { body, display } from "./site/fonts";
import { GrowingTree, MobileCta } from "./site/wow";

/**
 * Home page, rebuilt 12/2026: one promise (a real tree with photo and GPS),
 * one path (choose → pay on Stripe), proof only from real adoptions.
 */
export default function HomeClient() {
  const { language } = useLanguage();
  const lang = toHomeLang(language);
  const c = HOME_COPY[lang];
  const [sheetOpen, setSheetOpen] = useState(false);
  const [preset, setPreset] = useState<SheetPreset>({ mode: "monthly" });

  const openSheet = useCallback((p: SheetPreset) => {
    setPreset(p);
    setSheetOpen(true);
  }, []);

  return (
    <div className={`site-root ${display.variable} ${body.variable} bg-paper text-ink`}>
      <a href="#inhalt" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
        Zum Inhalt
      </a>
      <SiteHeader onAdopt={() => openSheet({ mode: "monthly" })} />
      <main id="inhalt">
        <Hero c={c} lang={lang} onOpen={openSheet} />
        <HowItWorks c={c} />
        <Proof c={c} />
        <JourneyMapSection />
        <Pricing c={c} lang={lang} onOpen={openSheet} />
        <MoneySplit c={c} />
        <GiftBand c={c} onOpen={openSheet} />
        <Faq c={c} />
      </main>
      <SiteFooter />
      <GrowingTree />
      <MobileCta label={c.nav.cta} sub={c.hero.sticky} onClick={() => openSheet({ mode: "monthly" })} hidden={sheetOpen} />
      <AdoptSheet open={sheetOpen} preset={preset} onOpenChange={setSheetOpen} c={c} lang={lang} />
    </div>
  );
}
