"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "@/lib/i18n";
import { LanguageToggle } from "./LanguageToggle";
import { Menu, X, ArrowRight, LayoutDashboard } from "lucide-react";

export function Navbar() {
  const { t, isUrdu } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    try {
      const token = localStorage.getItem("farm_dost_token");
      setIsLoggedIn(Boolean(token));
    } catch {
      // ignore
    }
  }, []);

  const navLinks = [
    { href: "#features", label: t("nav.features") },
    { href: "#preview", label: t("nav.milkTracking") },
    { href: "#comparison", label: t("comparison.badge") },
    { href: "#testimonials", label: t("nav.testimonials") },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-b border-slate-800 text-white shadow-md transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        
        {/* Brand Logo & Name */}
        <Link href="/" className="flex items-center gap-3 group focus:outline-none">
          <div className="relative h-9 w-9 rounded-lg overflow-hidden bg-slate-900 border border-slate-800 shadow-2xs group-hover:scale-105 transition-transform">
            <Image
              src="/logo/main_logo.jpg"
              alt="Farm Dost Logo"
              fill
              sizes="36px"
              priority
              className="object-cover"
            />
          </div>
          <span className="text-lg font-medium tracking-tight text-white group-hover:text-slate-200 transition-colors">
            {isUrdu ? t("brand.nameUrdu") : t("brand.name")}
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-normal text-slate-300 hover:text-white transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions: Language Switcher + Single Sign In / Dashboard Button */}
        <div className="hidden sm:flex items-center gap-3.5">
          <LanguageToggle theme="dark" />

          {isLoggedIn ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-xs active:scale-98 transition-all"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>{t("dashboard.navDashboard", "Dashboard")}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-medium px-4 py-2 rounded-lg bg-white text-slate-950 shadow-xs hover:bg-slate-100 active:scale-98 transition-all"
            >
              <span>{t("nav.login")}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          )}
        </div>

        {/* Mobile menu toggle */}
        <div className="flex items-center gap-2 sm:hidden">
          <LanguageToggle theme="dark" />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-900 transition-colors focus:outline-none"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-950 border-b border-slate-800 px-6 py-5 shadow-xl space-y-4">
          <nav className="flex flex-col space-y-3">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-normal text-slate-300 hover:text-white py-1"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="pt-4 border-t border-slate-800 flex flex-col gap-2.5">
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold shadow-xs flex items-center justify-center gap-2 transition-all"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>{t("dashboard.navDashboard", "Dashboard")}</span>
              </Link>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-lg bg-white text-slate-950 text-xs font-medium hover:bg-slate-100 transition-all"
              >
                {t("nav.login")}
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
