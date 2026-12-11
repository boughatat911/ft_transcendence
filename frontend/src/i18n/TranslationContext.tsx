"use client";

import { createContext, useContext, useState, useCallback, useMemo, useEffect, type ReactNode } from "react";
import en from "./messages/en";
import fr from "./messages/fr";
import es from "./messages/es";
import { contribMessages } from "./messages/contrib";
import {
  isLocale,
  LOCALE_STORAGE_KEY,
  LOCALE_COOKIE,
  type Locale,
} from "./locale";

export { isLocale, LOCALE_STORAGE_KEY, LOCALE_COOKIE, type Locale };
export { SUPPORTED_LOCALES } from "./locale";

type NestedMessages = { [key: string]: string | NestedMessages };

function deepMerge(target: NestedMessages, source: NestedMessages): NestedMessages {
  const out: NestedMessages = { ...target };
  for (const [key, value] of Object.entries(source)) {
    if (
      value !== null &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      out[key] !== null &&
      typeof out[key] === "object"
    ) {
      out[key] = deepMerge(out[key] as NestedMessages, value as NestedMessages);
    } else {
      out[key] = value;
    }
  }
  return out;
}

const baseMessages: Record<Locale, NestedMessages> = { en, fr, es };
const staticMessages: Record<Locale, NestedMessages> = {
  en: deepMerge(baseMessages.en as unknown as NestedMessages, contribMessages.en),
  fr: deepMerge(baseMessages.fr as unknown as NestedMessages, contribMessages.fr),
  es: deepMerge(baseMessages.es as unknown as NestedMessages, contribMessages.es),
};

interface TranslationContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const TranslationContext = createContext<TranslationContextValue | null>(null);

function resolve(messages: NestedMessages, key: string): string | undefined {
  const parts = key.split(".");
  let current: NestedMessages | string = messages;
  for (const part of parts) {
    if (typeof current === "string" || current == null) return undefined;
    current = current[part];
  }
  return typeof current === "string" ? current : undefined;
}

function interpolate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, key) =>
    params[key] !== undefined ? String(params[key]) : `{${key}}`
  );
}

export function persistLocale(locale: Locale) {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {}
  try {
    document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = locale;
  } catch {}
}

export function TranslationProvider({
  children,
  initialLocale = "en",
}: {
  children: ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isLocale(stored) && stored !== initialLocale) {
        setLocaleState(stored);
        document.documentElement.lang = stored;
      }
    } catch {}
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    persistLocale(next);
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const value = resolve(staticMessages[locale], key);
      if (value === undefined) {
        const fallback = resolve(staticMessages.en, key);
        if (fallback !== undefined) return interpolate(fallback, params);
        return key;
      }
      return interpolate(value, params);
    },
    [locale]
  );

  const value = useMemo(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t]
  );

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation() {
  const ctx = useContext(TranslationContext);
  if (!ctx) throw new Error("useTranslation must be used within TranslationProvider");
  return ctx;
}

export function useLocale(): Locale {
  const ctx = useContext(TranslationContext);
  return ctx?.locale ?? "en";
}
