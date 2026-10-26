"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "@/lib/i18n";
import { LanguageToggle } from "./LanguageToggle";
import { Phone, Mail, MapPin } from "lucide-react";

export function Footer() {
  const { t, isUrdu } = useTranslation();

  return (
    <footer className="bg-slate-950 text-slate-400 text-sm border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative h-10 w-10 rounded-xl overflow-hidden bg-slate-900 border border-slate-700">
                <Image
                  src="/logo/main_logo.jpg"
                  alt="Farm Dost Logo"
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                {isUrdu ? t("brand.nameUrdu") : t("brand.name")}
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm font-normal">
              {t("footer.about")}
            </p>

            <div className="pt-2">
              <LanguageToggle />
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider">
              {t("footer.linksHeader")}
            </h4>
            <ul className="space-y-2 text-xs font-medium">
              <li>
                <a href="#features" className="hover:text-white transition-colors">
                  {t("nav.features")}
                </a>
              </li>
              <li>
                <a href="#preview" className="hover:text-white transition-colors">
                  {t("nav.milkTracking")}
                </a>
              </li>
              <li>
                <a href="#comparison" className="hover:text-white transition-colors">
                  {t("comparison.badge")}
                </a>
              </li>
              <li>
                <a href="#testimonials" className="hover:text-white transition-colors">
                  {t("nav.testimonials")}
                </a>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  {t("nav.login")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Core Modules */}
          <div className="space-y-3">
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider">
              {t("footer.modulesHeader")}
            </h4>
            <ul className="space-y-2 text-xs font-medium">
              <li>
                <span className="text-slate-400">{t("features.milk.title")}</span>
              </li>
              <li>
                <span className="text-slate-400">{t("features.animal.title")}</span>
              </li>
              <li>
                <span className="text-slate-400">{t("features.staff.title")}</span>
              </li>
              <li>
                <span className="text-slate-400">{t("features.expenses.title")}</span>
              </li>
              <li>
                <span className="text-slate-400">{t("features.analytics.title")}</span>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider">
              {t("footer.contactHeader")}
            </h4>
            <ul className="space-y-2.5 text-xs font-medium">
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-blue-400" />
                <span>{t("footer.phone")}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-blue-400" />
                <span>{t("footer.email")}</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-blue-400" />
                <span>{t("footer.address")}</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 font-normal">
          <div>{t("footer.copyright")}</div>
          <div className="flex gap-4">
            <a href="#" className="hover:text-slate-300 transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-slate-300 transition-colors">
              Terms of Service
            </a>
            <a href="#" className="hover:text-slate-300 transition-colors">
              Security
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
