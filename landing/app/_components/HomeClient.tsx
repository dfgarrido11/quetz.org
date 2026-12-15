"use client";

import { useState } from "react";
import Header from "../components/header";
import HeroSection from "../components/hero-section";
import PlansSection from "../components/plans-section";
import HowItWorksSection from "../components/how-it-works-section";
import TransparencySection from "../components/transparency-section";
import GallerySection from "../components/gallery-section";
import TreesSection from "../components/trees-section";
import SchoolSection from "../components/school-section";
import FarmersSection from "../components/farmers-section";
import TestimonialsSection from "../components/testimonials-section";
import CsrTeaserSection from "../components/csr-teaser-section";
import GiftTeaserSection from "../components/gift-teaser-section";
import FaqSection from "../components/faq-section";
import NewsletterSection from "../components/newsletter-section";
import { LeadModal } from "../components/lead-modal";
import AdoptionModal from "../components/adoption-modal";
import DonationModal from "../components/donation-modal";
import ChatWidget from "../components/chat-widget";
import Footer from "../components/footer";
import TeamSection from "../components/team-section";
import { Reveal, ScrollProgress } from "../components/flow-effects";
import type { ImpactStats } from "@/lib/impact-stats";

export default function HomeClient({ stats }: { stats: ImpactStats }) {
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [isAdoptionModalOpen, setIsAdoptionModalOpen] = useState(false);
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
  const [selectedTree, setSelectedTree] = useState<any>(null);

  const openLeadModal = () => setIsLeadModalOpen(true);
  const closeLeadModal = () => setIsLeadModalOpen(false);

  const openAdoptionModal = (tree: any) => {
    setSelectedTree(tree);
    setIsAdoptionModalOpen(true);
  };
  const closeAdoptionModal = () => setIsAdoptionModalOpen(false);

  const openDonationModal = () => setIsDonationModalOpen(true);
  const closeDonationModal = () => setIsDonationModalOpen(false);

  return (
    <>
      <ScrollProgress />
      <Header onOpenModal={openLeadModal} />
      <HeroSection onLeadModalOpen={openLeadModal} />
      <Reveal><PlansSection /></Reveal>
      <Reveal><HowItWorksSection /></Reveal>
      <Reveal><TransparencySection stats={stats} /></Reveal>
      <Reveal><GallerySection /></Reveal>
      <Reveal><TreesSection onAdopt={openAdoptionModal} /></Reveal>
      <Reveal><FarmersSection /></Reveal>
      <Reveal><SchoolSection stats={stats} onOpenDonation={openDonationModal} /></Reveal>
      <Reveal><CsrTeaserSection /></Reveal>
      <Reveal><GiftTeaserSection /></Reveal>
      <Reveal><TestimonialsSection /></Reveal>
      <Reveal><TeamSection /></Reveal>
      <Reveal><FaqSection /></Reveal>
      <Reveal><NewsletterSection stats={stats} /></Reveal>
      <Footer />
      <LeadModal open={isLeadModalOpen} onOpenChange={closeLeadModal} />
      <AdoptionModal isOpen={isAdoptionModalOpen} onClose={closeAdoptionModal} tree={selectedTree} />
      <DonationModal isOpen={isDonationModalOpen} onClose={closeDonationModal} />
      <ChatWidget />
    </>
  );
}
