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
        className={`inline-flex items-center p-1 rounded-full border border-slate-700 bg-slate-900/90 shadow-inner text-xs font-semibold ${className}`}
      >
        <button
          type="button"
          onClick={() => setLanguage("en")}
          aria-label="Switch to English"
          className={`px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5 cursor-pointer ${
            !isUrdu
              ? "bg-white text-slate-950 shadow-xs font-bold"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>English</span>
        </button>

        <button
          type="button"
          onClick={() => setLanguage("ur")}
          aria-label="اردو میں تبدیل کریں"
          className={`px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5 cursor-pointer ${
            isUrdu
              ? "bg-white text-slate-950 shadow-xs font-bold"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <span>اردو</span>
        </button>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center p-1 rounded-full border border-slate-200 bg-white shadow-xs text-xs font-semibold ${className}`}
    >
      <button
        type="button"
        onClick={() => setLanguage("en")}
        aria-label="Switch to English"
        className={`px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5 cursor-pointer ${
          !isUrdu
            ? "bg-slate-900 text-white shadow-xs font-bold"
            : "text-slate-600 hover:text-slate-950"
        }`}
      >
        <Globe className="w-3.5 h-3.5" />
        <span>English</span>
      </button>

      <button
        type="button"
        onClick={() => setLanguage("ur")}
        aria-label="اردو میں تبدیل کریں"
        className={`px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5 cursor-pointer ${
          isUrdu
            ? "bg-slate-900 text-white shadow-xs font-bold"
            : "text-slate-600 hover:text-slate-950"
        }`}
      >
        <span>اردو</span>
      </button>
    </div>
  );
}
