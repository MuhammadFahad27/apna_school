"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Home } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { LanguageToggle } from "@/components/LanguageToggle";
import { LogoMark } from "@/components/LogoMark";

export default function NotFound() {
  const { t, isUrdu } = useTranslation();

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#f4f7f4] text-[#10261c]">
      {/* Top Header */}
      <header className="w-full border-b border-[#d7e6dc] bg-[#f4f7f4]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <LogoMark alt="" className="h-12 w-auto" />
            <span className="text-base font-bold tracking-tight text-slate-900">
              {isUrdu ? t("brand.nameUrdu") : t("brand.name")}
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
          className="w-full max-w-md text-center space-y-4"
        >
          <div className="text-7xl font-extrabold tracking-tight text-[#1f7a45]">
            404
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            {isUrdu ? "صفحہ دستیاب نہیں ہے" : "Page Not Found"}
          </h2>
          <p className="text-sm text-slate-500">
            {isUrdu
              ? "مطلوبہ صفحہ موجود نہیں ہے یا تبدیل ہو چکا ہے۔"
              : "The page you are looking for does not exist or has been moved."}
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0c3a2b] text-white font-semibold text-sm hover:bg-[#14553c] shadow-sm transition"
            >
              <Home className="w-4 h-4" />
              <span>{isUrdu ? "مرکزی صفحہ پر جائیں" : "Back to Home"}</span>
            </Link>
          </div>
        </motion.div>
      </main>

      <footer className="py-6 text-center text-xs text-[#5d7a6b] border-t border-[#d7e6dc] bg-white">
        © 2026 Al Harmain School System • Karachi
      </footer>
    </div>
  );
}
