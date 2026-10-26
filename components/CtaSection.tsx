"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "@/lib/i18n";
import { ArrowRight, PhoneCall, ShieldCheck } from "lucide-react";

export function CtaSection() {
  const { t } = useTranslation();

  return (
    <section className="relative py-20 overflow-hidden bg-slate-900 text-white">
      {/* Background dairy imagery */}
      <div className="absolute inset-0 opacity-20 mix-blend-luminosity">
        <Image
          src="/landing_page/image_1.jpg"
          alt="Dairy Background"
          fill
          className="object-cover"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/90 to-slate-900/70" />

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight leading-tight max-w-2xl mx-auto text-white">
          {t("cta.title")}
        </h2>

        <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed font-normal">
          {t("cta.subtitle")}
        </p>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-white text-slate-950 font-medium text-xs sm:text-sm shadow-xs hover:bg-slate-100 active:scale-98 transition-all group"
          >
            <span>{t("cta.button")}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 rtl:rotate-180 transition-transform" />
          </Link>

          <a
            href="tel:+923001234567"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-slate-700 bg-slate-800/60 text-white font-normal text-xs sm:text-sm hover:bg-slate-800 transition-all"
          >
            <PhoneCall className="w-3.5 h-3.5 text-slate-300" />
            <span>{t("cta.contact")}</span>
          </a>
        </div>

        <div className="pt-2 flex items-center justify-center gap-2 text-xs text-slate-400 font-normal">
          <ShieldCheck className="w-3.5 h-3.5 text-slate-300" />
          <span>{t("cta.guarantee")}</span>
        </div>
      </div>
    </section>
  );
}
