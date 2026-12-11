"use client";

import { useEffect } from "react";
import { useTranslation, persistLocale } from "./TranslationContext";
import { isLocale } from "./locale";

export function LocaleSync({ language }: { language: string }) {
  const { locale, setLocale } = useTranslation();

  useEffect(() => {
    if (isLocale(language) && language !== locale) {
      setLocale(language);
      persistLocale(language);
    }
  }, [language, locale, setLocale]);

  return null;
}
