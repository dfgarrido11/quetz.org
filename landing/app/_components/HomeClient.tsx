"use client";

import { useCallback, useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { HOME_COPY, toHomeLang } from "@/lib/home-copy";
import { STORY_COPY } from "@/lib/story-copy";
import SiteFooter from "./site/site-footer";
import AdoptSheet from "./site/adopt-sheet";
import { Faq, GiftBand, MoneySplit, type SheetPreset } from "./site/sections";
import { MobileCta } from "./site/wow";
import { body, display, mono } from "./story/fonts";
import { SmoothScroll } from "./story/motion";
import StoryHeader from "./story/story-header";
import SeamHero from "./story/seam-hero";
import { Ground, People, Route } from "./story/chapters";
import Plates from "./story/plates";

/**
 * Home page, 12/2026, direction «Aus Staub wird Wald»: a dark, scroll-led story
 * told with real aerial photos of Zacapa (hero seam → ground → people → route),
 * then the field-book plates for prices, the money split, gifts and questions
 * on paper. One path to buy: the adoption sheet → Stripe.
 */
export default function HomeClient() {
  const { language } = useLanguage();
  const lang = toHomeLang(language);
  const c = HOME_COPY[lang];
  const s = STORY_COPY[lang];
  const [sheetOpen, setSheetOpen] = useState(false);
  const [preset, setPreset] = useState<SheetPreset>({ mode: "monthly" });

  const openSheet = useCallback((p: SheetPreset) => {
    setPreset(p);
    setSheetOpen(true);
  }, []);

  return (
    <div className={`story-root ${display.variable} ${body.variable} ${mono.variable}`}>
      <SmoothScroll />
      <a href="#boden" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-bone focus:px-4 focus:py-2 focus:text-night">
        {s.skip}
      </a>
      <StoryHeader onAdopt={() => openSheet({ mode: "monthly" })} />
      <main id="inhalt">
        <SeamHero s={s} onOpen={openSheet} />
        <Ground s={s} />
        <People s={s} />
        <Route s={s} lang={lang} />
        <Plates c={c} s={s} lang={lang} onOpen={openSheet} />
        <div className="site-root bg-paper text-ink">
          <MoneySplit c={c} />
          <GiftBand c={c} onOpen={openSheet} />
          <Faq c={c} />
        </div>
      </main>
      <div className="site-root">
        <SiteFooter />
      </div>
      <MobileCta label={c.nav.cta} sub={c.hero.sticky} onClick={() => openSheet({ mode: "monthly" })} hidden={sheetOpen} />
      <AdoptSheet open={sheetOpen} preset={preset} onOpenChange={setSheetOpen} c={c} lang={lang} />
    </div>
  );
}
