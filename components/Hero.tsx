"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, type Variants } from "motion/react";
import { useTranslation } from "@/lib/i18n";
import { ArrowRight } from "lucide-react";
import { AndroidPhoneMockup } from "./AndroidPhoneMockup";

export function Hero() {
  const { t } = useTranslation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    try {
      const token = localStorage.getItem("farm_dost_token");
      setIsLoggedIn(Boolean(token));
    } catch {
      // ignore
    }
  }, []);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.05,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };

  return (
    <section className="relative overflow-hidden pt-6 pb-10 md:pt-10 md:pb-14 bg-[#f8fafc]">
      {/* Centered, Well-Balanced Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Harmonious 2-Column Grid: Left Text + Right Phone (Aligned & Proportional) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          
          {/* Left Column: Headline, Subtitle & CTAs */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="lg:col-span-7 text-left rtl:text-right space-y-5"
          >
            
            {/* Divided Headline with Balanced Line Rhythm */}
            <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-normal tracking-tight leading-[1.26]">
              <motion.span
                variants={itemVariants}
                className="block text-slate-800"
              >
                {t("hero.titleLine1")}
              </motion.span>
              
              <motion.span
                variants={itemVariants}
                className="block font-medium text-slate-950 py-0.5"
              >
                {t("hero.titleLine2")}
              </motion.span>
              
              <motion.span
                variants={itemVariants}
                className="block text-slate-600 font-normal"
              >
                {t("hero.titleLine3")}
              </motion.span>
            </h1>

            {/* Subtitle */}
            <motion.p
              variants={itemVariants}
              className="text-sm sm:text-base text-slate-600 font-normal leading-relaxed max-w-lg"
            >
              {t("hero.subtitle")}
            </motion.p>

            {/* Action Buttons */}
            <motion.div
              variants={itemVariants}
              className="pt-1 flex flex-col sm:flex-row items-start rtl:items-start gap-3"
            >
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href={isLoggedIn ? "/dashboard" : "/login"}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-slate-900 text-white font-medium text-xs sm:text-sm hover:bg-slate-800 transition-colors group cursor-pointer shadow-xs"
                >
                  <span>{isLoggedIn ? t("dashboard.navDashboard", "Go to Dashboard") : t("hero.ctaPrimary")}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 rtl:rotate-180 transition-transform" />
                </Link>
              </motion.div>

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <a
                  href="#preview"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-medium text-xs sm:text-sm hover:bg-slate-50 hover:text-slate-950 transition-colors shadow-2xs cursor-pointer"
                >
                  <span>{t("hero.ctaSecondary")}</span>
                </a>
              </motion.div>
            </motion.div>

          </motion.div>

          {/* Right Column: Compact Android Phone - Fully Visible Without Scrolling */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
            className="lg:col-span-5 flex justify-center items-center"
          >
            <AndroidPhoneMockup />
          </motion.div>

        </div>

        {/* 4 Metric Stats Strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-10 sm:mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-slate-200 pt-6"
        >
          <div className="p-2 text-left rtl:text-right">
            <div className="text-xl sm:text-2xl font-medium tracking-tight text-slate-900">
              {t("hero.statsLiters")}
            </div>
            <div className="text-xs text-slate-500 font-normal mt-0.5">
              {t("hero.statsLitersDesc")}
            </div>
          </div>

          <div className="p-2 text-left rtl:text-right">
            <div className="text-xl sm:text-2xl font-medium tracking-tight text-slate-900">
              {t("hero.statsAnimals")}
            </div>
            <div className="text-xs text-slate-500 font-normal mt-0.5">
              {t("hero.statsAnimalsDesc")}
            </div>
          </div>

          <div className="p-2 text-left rtl:text-right">
            <div className="text-xl sm:text-2xl font-medium tracking-tight text-slate-900">
              {t("hero.statsAccuracy")}
            </div>
            <div className="text-xs text-slate-500 font-normal mt-0.5">
              {t("hero.statsAccuracyDesc")}
            </div>
          </div>

          <div className="p-2 text-left rtl:text-right">
            <div className="text-xl sm:text-2xl font-medium tracking-tight text-slate-900">
              {t("hero.statsSavings")}
            </div>
            <div className="text-xs text-slate-500 font-normal mt-0.5">
              {t("hero.statsSavingsDesc")}
            </div>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
