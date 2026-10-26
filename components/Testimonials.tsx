"use client";

import React from "react";
import { useTranslation } from "@/lib/i18n";
import { Star, Quote, ShieldCheck } from "lucide-react";

export function Testimonials() {
  const { t } = useTranslation();

  const reviews = [
    {
      quote: t("testimonials.review1.quote"),
      name: t("testimonials.review1.name"),
      farm: t("testimonials.review1.farm"),
      size: t("testimonials.review1.size"),
      initials: "TG",
    },
    {
      quote: t("testimonials.review2.quote"),
      name: t("testimonials.review2.name"),
      farm: t("testimonials.review2.farm"),
      size: t("testimonials.review2.size"),
      initials: "GR",
    },
    {
      quote: t("testimonials.review3.quote"),
      name: t("testimonials.review3.name"),
      farm: t("testimonials.review3.farm"),
      size: t("testimonials.review3.size"),
      initials: "WA",
    },
  ];

  return (
    <section id="testimonials" className="py-18 md:py-24 bg-[#f8fafc]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-left rtl:text-right max-w-3xl mb-12 space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-slate-600 text-xs font-normal border border-slate-200">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-700" />
            <span>{t("testimonials.badge")}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight text-slate-900">
            {t("testimonials.title")}
          </h2>
          <p className="text-base text-slate-600 font-normal">
            {t("testimonials.subtitle")}
          </p>
        </div>

        {/* Testimonial Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1 text-slate-900">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-slate-900 text-slate-900" />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-slate-300 rtl:scale-x-[-1]" />
                </div>

                <p className="text-xs sm:text-sm leading-relaxed text-slate-600 italic mb-5 font-normal">
                  “{rev.quote}”
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-900 text-white font-medium text-xs flex items-center justify-center shrink-0">
                  {rev.initials}
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-medium text-slate-900">{rev.name}</div>
                  <div className="text-xs text-slate-500 font-normal">{rev.farm}</div>
                  <div className="text-[11px] font-normal text-slate-600 mt-0.5">{rev.size}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
