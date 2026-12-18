"use client";

import { useState } from "react";
import Header from "../components/header";
import HeroSection from "../components/hero-section";
import PlansSection from "../components/plans-section";
import TransparencySection from "../components/transparency-section";
import GallerySection from "../components/gallery-section";
import TreesSection from "../components/trees-section";
import FarmersSection from "../components/farmers-section";
import TestimonialsSection from "../components/testimonials-section";
import GiftTeaserSection from "../components/gift-teaser-section";
import FaqSection from "../components/faq-section";
import { LeadModal } from "../components/lead-modal";
import AdoptionModal from "../components/adoption-modal";
import ChatWidget from "../components/chat-widget";
import Footer from "../components/footer";
import TeamSection from "../components/team-section";
import JourneyMapSection from "../components/journey-map-section";
import { Reveal, ScrollProgress } from "../components/flow-effects";
import type { ImpactStats } from "@/lib/impact-stats";

export default function HomeClient({ stats }: { stats: ImpactStats }) {
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [isAdoptionModalOpen, setIsAdoptionModalOpen] = useState(false);
  const [selectedTree, setSelectedTree] = useState<any>(null);

  const openLeadModal = () => setIsLeadModalOpen(true);
  const closeLeadModal = () => setIsLeadModalOpen(false);

  const openAdoptionModal = (tree: any) => {
    setSelectedTree(tree);
    setIsAdoptionModalOpen(true);
  };
  const closeAdoptionModal = () => setIsAdoptionModalOpen(false);


  return (
    <>
      <ScrollProgress />
      <Header onOpenModal={openLeadModal} />
      <HeroSection onLeadModalOpen={openLeadModal} />
      {/* Short home: value → trees with prices → Zacapa team → plans → Christmas gift → proof → FAQ.
          How-it-works, school, CSR and newsletter live on their own pages / were cut for focus. */}
      <JourneyMapSection />
      <Reveal><TreesSection onAdopt={openAdoptionModal} /></Reveal>
      <Reveal><FarmersSection /></Reveal>
      <Reveal><GallerySection /></Reveal>
      <Reveal><PlansSection /></Reveal>
      <Reveal><GiftTeaserSection /></Reveal>
      <Reveal><TransparencySection stats={stats} /></Reveal>
      <Reveal><TestimonialsSection /></Reveal>
      <Reveal><TeamSection /></Reveal>
      <Reveal><FaqSection /></Reveal>
      <Footer />
      <LeadModal open={isLeadModalOpen} onOpenChange={closeLeadModal} />
      <AdoptionModal isOpen={isAdoptionModalOpen} onClose={closeAdoptionModal} tree={selectedTree} />
      <ChatWidget />
    </>
  );
}
