"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Home,
  LayoutDashboard,
  Compass,
  ArrowRight,
  HelpCircle,
} from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { LanguageToggle } from "@/components/LanguageToggle";

export default function NotFound() {
  const router = useRouter();
  const { t, isUrdu } = useTranslation();

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#f8fafc] text-slate-900 selection:bg-slate-200">
      {/* Top Header */}
      <header className="w-full border-b border-slate-200/80 bg-white/70 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5 group focus:outline-none">
            <div className="relative h-8 w-8 overflow-hidden rounded-lg bg-slate-900 border border-slate-800 shadow-2xs group-hover:scale-105 transition-transform">
              <Image
                src="/logo/main_logo.jpg"
                alt="Farm Dost"
                fill
                sizes="32px"
                className="object-cover"
                priority
              />
            </div>
            <span className="text-base font-semibold tracking-tight text-slate-900">
              {isUrdu ? t("brand.nameUrdu", "فارم دوست") : t("brand.name", "Farm Dost")}
            </span>
          </Link>
          <LanguageToggle theme="light" />
        </div>
      </header>

      {/* Main 404 Hero Container */}
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="w-full max-w-lg text-center"
        >
          {/* Badge & Icon */}
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200/60 text-emerald-600 shadow-2xs">
            <Compass className="h-8 w-8 animate-spin" style={{ animationDuration: "12s" }} />
          </div>

          {/* Large Error Code */}
          <div className="mt-5 text-6xl sm:text-7xl font-extrabold tracking-tight text-slate-900">
            404
          </div>

          {/* Headings */}
          <h1 className="mt-3 text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {isUrdu ? "صفحہ دستیاب نہیں ہے" : "Page Not Found"}
          </h1>

          <p className="mt-2 text-xs sm:text-sm text-slate-500 leading-relaxed max-w-md mx-auto">
            {isUrdu
              ? "معذرت، جو صفحہ آپ تلاش کر رہے ہیں وہ موجود نہیں ہے یا اس کا راستہ تبدیل ہو چکا ہے۔"
              : "Sorry, the page you are looking for doesn't exist, has been removed, or is temporarily unavailable."}
          </p>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs sm:text-sm font-medium text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-slate-950 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              <span>{isUrdu ? "پیچھے جائیں" : "Go Back"}</span>
            </button>

            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-slate-800 transition-colors"
            >
              <Home className="h-4 w-4" />
              <span>{isUrdu ? "ہوم پیج" : "Return to Home"}</span>
            </Link>

            <Link
              href="/dashboard"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-emerald-500 transition-colors"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>{isUrdu ? "ڈیش بورڈ" : "Dashboard"}</span>
            </Link>
          </div>

          {/* Additional helpful links */}
          <div className="mt-10 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs text-left">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {isUrdu ? "مفید لنکس" : "Quick Navigation"}
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
              <Link
                href="/login"
                className="flex items-center justify-between rounded-lg p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-950 transition-colors"
              >
                <span>{isUrdu ? "لاگ ان پورٹل" : "Login Portal"}</span>
                <ArrowRight className="h-3 w-3 text-slate-400 rtl:rotate-180" />
              </Link>
              <Link
                href="/dashboard/farms"
                className="flex items-center justify-between rounded-lg p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-950 transition-colors"
              >
                <span>{isUrdu ? "ڈیری فارمز" : "Dairy Farms"}</span>
                <ArrowRight className="h-3 w-3 text-slate-400 rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-200/80 py-4 text-center text-xs text-slate-400">
        <p>© {new Date().getFullYear()} Farm Dost. All rights reserved.</p>
      </footer>
    </div>
  );
}
