"use client";

import React from "react";
import { useTranslation } from "@/lib/i18n";
import { XCircle, CheckCircle2, AlertTriangle, ShieldCheck } from "lucide-react";

export function ComparisonSection() {
  const { t } = useTranslation();

  return (
    <section id="comparison" className="py-18 md:py-24 bg-[#f8fafc]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-left rtl:text-right max-w-3xl mb-12 space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-slate-600 text-xs font-normal border border-slate-200">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-700" />
            <span>{t("comparison.badge")}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight text-slate-900">
            {t("comparison.title")}
          </h2>
          <p className="text-base text-slate-600 font-normal">
            {t("comparison.subtitle")}
          </p>
        </div>

        {/* 2-Column Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          
          {/* Old Way */}
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-2xs">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 rounded-xl bg-slate-100 text-slate-600">
                <AlertTriangle className="w-4 h-4 text-slate-600" />
              </div>
              <h3 className="text-base sm:text-lg font-medium text-slate-900">
                {t("comparison.oldWayTitle")}
              </h3>
            </div>

            <ul className="space-y-3.5 text-xs sm:text-sm text-slate-600 font-normal">
              <li className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>{t("comparison.oldItem1")}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>{t("comparison.oldItem2")}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>{t("comparison.oldItem3")}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>{t("comparison.oldItem4")}</span>
              </li>
            </ul>
          </div>

          {/* New Way (Farm Dost) */}
          <div className="rounded-2xl bg-slate-900 p-7 border border-slate-800 text-white shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 rounded-xl bg-slate-800 text-slate-300">
                <ShieldCheck className="w-4 h-4 text-slate-300" />
              </div>
              <h3 className="text-base sm:text-lg font-medium text-white">
                {t("comparison.newWayTitle")}
              </h3>
            </div>

            <ul className="space-y-3.5 text-xs sm:text-sm text-slate-300 font-normal">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                <span>{t("comparison.newItem1")}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                <span>{t("comparison.newItem2")}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                <span>{t("comparison.newItem3")}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                <span>{t("comparison.newItem4")}</span>
              </li>
            </ul>
          </div>

        </div>

      </div>
    </section>
  );
}
