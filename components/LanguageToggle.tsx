"use client";

import React from "react";
import { useTranslation } from "@/lib/i18n";
import { Globe } from "lucide-react";

interface LanguageToggleProps {
  className?: string;
  theme?: "dark" | "light";
}

export function LanguageToggle({ className = "", theme = "dark" }: LanguageToggleProps) {
  const { setLanguage, isUrdu } = useTranslation();
  const isDark = theme === "dark";

  if (isDark) {
    return (
      <div
        className={`inline-flex items-center rounded-full border border-slate-700 bg-slate-900/90 p-1 text-xs font-semibold shadow-inner ${className}`}
      >
        <button
          type="button"
          onClick={() => setLanguage("en")}
          aria-label="Switch to English"
          className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 transition-all ${
            !isUrdu ? "bg-white font-bold text-slate-950 shadow-xs" : "text-slate-400 hover:text-white"
          }`}
        >
          <Globe className="h-3.5 w-3.5" />
          <span>English</span>
        </button>
        <button
          type="button"
          onClick={() => setLanguage("ur")}
          aria-label="اردو میں تبدیل کریں"
          className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 transition-all ${
            isUrdu ? "bg-white font-bold text-slate-950 shadow-xs" : "text-slate-400 hover:text-white"
          }`}
        >
          <span>اردو</span>
        </button>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex h-9 items-center rounded-full border border-[#cfe0d6] bg-white p-1 text-xs font-semibold ${className}`}
    >
      <button
        type="button"
        onClick={() => setLanguage("en")}
        aria-label="Switch to English"
        className={`inline-flex h-7 cursor-pointer items-center rounded-full px-2.5 transition-all sm:px-3 ${
          !isUrdu ? "bg-[#0c3a2b] text-white" : "text-[#3d5c4c] hover:text-[#0c3a2b]"
        }`}
      >
        <Globe className="me-1 hidden h-3.5 w-3.5 sm:block" />
        <span className="sm:hidden">EN</span>
        <span className="hidden sm:inline">English</span>
      </button>
      <button
        type="button"
        onClick={() => setLanguage("ur")}
        aria-label="اردو میں تبدیل کریں"
        className={`inline-flex h-7 cursor-pointer items-center rounded-full px-2.5 transition-all sm:px-3 ${
          isUrdu ? "bg-[#0c3a2b] text-white" : "text-[#3d5c4c] hover:text-[#0c3a2b]"
        }`}
      >
        اردو
      </button>
    </div>
  );
}
