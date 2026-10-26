"use client";

import React from "react";
import { motion } from "motion/react";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { PhotoShowcase } from "@/components/PhotoShowcase";
import { FeatureGrid } from "@/components/FeatureGrid";
import { InteractivePreview } from "@/components/InteractivePreview";
import { ComparisonSection } from "@/components/ComparisonSection";
import { Testimonials } from "@/components/Testimonials";
import { CtaSection } from "@/components/CtaSection";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="min-h-screen flex flex-col bg-[#f8fafc]"
    >
      <Navbar />
      <main className="flex-1">
        <Hero />
        <PhotoShowcase />
        <FeatureGrid />
        <InteractivePreview />
        <ComparisonSection />
        <Testimonials />
        <CtaSection />
      </main>
      <Footer />
    </motion.div>
  );
}
