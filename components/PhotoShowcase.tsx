"use client";

import React from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { useTranslation } from "@/lib/i18n";

export function PhotoShowcase() {
  const { isUrdu } = useTranslation();

  return (
    <section className="py-12 bg-white border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          
          {/* Photo 1 */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="space-y-3"
          >
            <div className="relative aspect-[3/2] w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-2xs group">
              <Image
                src="/landing_page/image_1.jpg"
                alt="Modern dairy milking barn operations"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-102"
              />
            </div>
            <div className="px-1 text-left rtl:text-right">
              <div className="text-sm font-medium text-slate-900">
                {isUrdu ? "دودھ کی پیداوار اور مویشیوں کا مکمل ریکارڈ" : "Milking Barn Operations & Yield Tracking"}
              </div>
              <p className="text-xs text-slate-500 font-normal mt-0.5">
                {isUrdu
                  ? "ہر جانور کے ٹیگ کے مطابق صبح اور شام کے دودھ اور چربی کا درست حساب۔"
                  : "Accurate morning and evening production logged per animal tag."}
              </p>
            </div>
          </motion.div>

          {/* Photo 2 */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="space-y-3"
          >
            <div className="relative aspect-[3/2] w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-2xs group">
              <Image
                src="/landing_page/images_2.jpg"
                alt="Silage and nutrition management"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-102"
              />
            </div>
            <div className="px-1 text-left rtl:text-right">
              <div className="text-sm font-medium text-slate-900">
                {isUrdu ? "چارہ، سائیلج اور روزانہ خوراک کا انتظام" : "Silage, Fodder & Feed Expense Control"}
              </div>
              <p className="text-xs text-slate-500 font-normal mt-0.5">
                {isUrdu
                  ? "روزانہ سبز چارہ، ونڈا اور سائیلج کے اخراجات کا شفاف کھاتہ۔"
                  : "Daily feed consumption tracked against milk yield for optimal profitability."}
              </p>
            </div>
          </motion.div>

        </div>

      </div>
    </section>
  );
}
