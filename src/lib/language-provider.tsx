"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Language, initializeLanguage, setLanguage as setAppLanguage, t } from "./translations";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  dir: "ltr" | "rtl";
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  t: (key) => key,
  dir: "ltr",
  isRTL: false,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const lang = initializeLanguage();
    setLanguageState(lang);
    applyLanguage(lang);
  }, []);

  const applyLanguage = (lang: Language) => {
    const dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
    setAppLanguage(lang);
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    applyLanguage(lang);
  };

  if (!mounted) {
    return (
      <LanguageContext.Provider value={{ language: "en", setLanguage, t, dir: "ltr", isRTL: false }}>
        {children}
      </LanguageContext.Provider>
    );
  }

  const dir = language === "ar" ? "rtl" : "ltr";
  const isRTL = language === "ar";

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, dir, isRTL }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);

