"use client";

import React from "react";
import { motion, type Variants } from "motion/react";
import { useTranslation } from "@/lib/i18n";
import {
  Milk,
  HeartPulse,
  Users2,
  Receipt,
  LineChart,
  Smartphone,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export function FeatureGrid() {
  const { t } = useTranslation();

  const features = [
    {
      icon: Milk,
      tag: t("features.milk.tag"),
      title: t("features.milk.title"),
      desc: t("features.milk.desc"),
      iconBg: "bg-slate-100 text-slate-800",
    },
    {
      icon: HeartPulse,
      tag: t("features.animal.tag"),
      title: t("features.animal.title"),
      desc: t("features.animal.desc"),
      iconBg: "bg-slate-100 text-slate-800",
    },
    {
      icon: Users2,
      tag: t("features.staff.tag"),
      title: t("features.staff.title"),
      desc: t("features.staff.desc"),
      iconBg: "bg-slate-100 text-slate-800",
    },
    {
      icon: Receipt,
      tag: t("features.expenses.tag"),
      title: t("features.expenses.title"),
      desc: t("features.expenses.desc"),
      iconBg: "bg-slate-100 text-slate-800",
    },
    {
      icon: LineChart,
      tag: t("features.analytics.tag"),
      title: t("features.analytics.title"),
      desc: t("features.analytics.desc"),
      iconBg: "bg-slate-100 text-slate-800",
    },
    {
      icon: Smartphone,
      tag: t("features.offline.tag"),
      title: t("features.offline.title"),
      desc: t("features.offline.desc"),
      iconBg: "bg-slate-100 text-slate-800",
    },
  ];

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };

  return (
    <section id="features" className="py-18 md:py-24 bg-[#f8fafc]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5 }}
          className="text-left rtl:text-right max-w-3xl mb-14 space-y-2.5"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-slate-600 text-xs font-normal border border-slate-200">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-700" />
            <span>{t("features.badge")}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight text-slate-900 leading-tight">
            {t("features.title")}
          </h2>
          <p className="text-base text-slate-600 font-normal leading-relaxed">
            {t("features.subtitle")}
          </p>
        </motion.div>

        {/* Feature Cards Grid with Staggered Entrance */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          variants={containerVariants}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={idx}
                variants={cardVariants}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="group relative rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs hover:shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className={`p-3 rounded-xl ${feature.iconBg}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-normal px-2.5 py-0.5 rounded-full border border-slate-200 bg-slate-50 text-slate-600">
                      {feature.tag}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-medium text-slate-900 mb-2 group-hover:text-slate-950 transition-colors">
                    {feature.title}
                  </h3>

                  <p className="text-xs sm:text-sm leading-relaxed text-slate-500 font-normal">
                    {feature.desc}
                  </p>
                </div>

                <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-700">
                  <span>Farm module</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 rtl:rotate-180 transition-transform" />
                </div>
              </motion.div>
            );
          })}
        </motion.div>

      </div>
    </section>
  );
}
