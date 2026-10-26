"use client";

import React, { createContext, useContext, useEffect, useState, useTransition } from "react";
import enTranslations from "@/locales/english.json";
import urTranslations from "@/locales/urdu.json";

export type Language = "en" | "ur";

export interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  dir: "ltr" | "rtl";
  isUrdu: boolean;
  t: (keyPath: string, fallback?: string) => string;
}

const translations: Record<Language, any> = {
  en: enTranslations,
  ur: urTranslations,
};

const I18nContext = createContext<I18nContextType | null>(null);

function getNestedValue(obj: any, path: string): string | undefined {
  if (!obj || !path) return undefined;
  const parts = path.split(".");
  let current: any = obj;
  for (const part of parts) {
    if (current === undefined || current === null) return undefined;
    current = current[part];
  }
  return typeof current === "string" ? current : undefined;
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [, startTransition] = useTransition();

  // Load initial preference from localStorage if available
  useEffect(() => {
    try {
      const saved = localStorage.getItem("farm_dost_lang") as Language;
      if (saved === "en" || saved === "ur") {
        setLanguageState(saved);
      }
    } catch {
      // ignore SSR or localStorage access error
    }
  }, []);

  // Update HTML document direction and lang attribute
  useEffect(() => {
    const isUr = language === "ur";
    const dir = isUr ? "rtl" : "ltr";
    document.documentElement.lang = language;
    document.documentElement.dir = dir;

    if (isUr) {
      document.documentElement.classList.add("font-urdu");
    } else {
      document.documentElement.classList.remove("font-urdu");
    }
  }, [language]);

  const setLanguage = (lang: Language) => {
    startTransition(() => {
      setLanguageState(lang);
      try {
        localStorage.setItem("farm_dost_lang", lang);
      } catch {
        // ignore
      }
    });
  };

  const toggleLanguage = () => {
    setLanguage(language === "en" ? "ur" : "en");
  };

  const isUrdu = language === "ur";
  const dir = isUrdu ? "rtl" : "ltr";

  const t = (keyPath: string, fallback?: string): string => {
    const primaryValue = getNestedValue(translations[language], keyPath);
    if (primaryValue !== undefined) return primaryValue;

    // Fallback to English if Urdu key is missing
    const enFallback = getNestedValue(translations.en, keyPath);
    if (enFallback !== undefined) return enFallback;

    return fallback ?? keyPath;
  };

  return (
    <I18nContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        dir,
        isUrdu,
        t,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useTranslation must be used within an I18nProvider");
  }
  return context;
}
