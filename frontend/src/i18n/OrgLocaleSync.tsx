"use client";

import { useContext, useEffect, useRef } from "react";
import { AuthContext } from "@/contexts/AuthContext";
import { getSettings } from "@/lib/api/settings";
import {
  useTranslation,
  isLocale,
  LOCALE_STORAGE_KEY,
} from "./TranslationContext";

export function OrgLocaleSync() {
  const auth = useContext(AuthContext) as {
    isAuthLoaded?: boolean;
    isLoggedIn?: boolean;
    hasOrg?: boolean | null;
    authUser?: { role?: string } | null;
  } | null;
  const { locale, setLocale } = useTranslation();
  const appliedRef = useRef(false);

  const isAuthLoaded = auth?.isAuthLoaded;
  const isLoggedIn = auth?.isLoggedIn;
  const hasOrg = auth?.hasOrg;
  const isSuperAdmin = auth?.authUser?.role === "super_admin";

  useEffect(() => {
    if (appliedRef.current) return;
    if (!isAuthLoaded || !isLoggedIn || !hasOrg || isSuperAdmin) return;

    let explicit: string | null = null;
    try {
      explicit = localStorage.getItem(LOCALE_STORAGE_KEY);
    } catch {
      explicit = null;
    }
    if (explicit) {
      appliedRef.current = true;
      return;
    }

    appliedRef.current = true;
    let cancelled = false;
    getSettings()
      .then((data) => {
        if (cancelled) return;
        if (isLocale(data.language) && data.language !== locale) {
          setLocale(data.language);
        }
      })
      .catch(() => {
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthLoaded, isLoggedIn, hasOrg, isSuperAdmin, locale, setLocale]);

  return null;
}
