"use client";

import { useEffect } from "react";
import { useSettings } from "./SettingsContext";
import { getSettings as getSettingsApi } from "@/lib/api/settings";
import { useToast } from "@/components/ui/ToastProvider";
import { useTranslation, type Locale } from "@/i18n/TranslationContext";

const VALID_LOCALES: Locale[] = ["en", "fr", "es"];

export default function SettingsFetcher() {
  const { isSettingsLoaded, updateSettings, setIsSettingsLoaded } = useSettings();
  const { toast } = useToast();
  const { setLocale, t } = useTranslation();

  useEffect(() => {
    if (isSettingsLoaded) return;

    const loadSettings = async () => {
      try {
        const data = await getSettingsApi();
        updateSettings(data);
        if (VALID_LOCALES.includes(data.language as Locale)) {
          setLocale(data.language as Locale);
          document.documentElement.lang = data.language;
        }
      } catch {
        toast(t("misc.failedLoadSettings"), "error");
      } finally {
        setIsSettingsLoaded(true);
      }
    };

    loadSettings();
  }, [isSettingsLoaded, updateSettings, setIsSettingsLoaded, setLocale]);

  return null;
}