"use client";

import { useContext } from "react";
import { Globe } from "lucide-react";
import { AuthContext } from "@/contexts/AuthContext";
import { useTranslation, isLocale, type Locale } from "@/i18n/TranslationContext";
import { updateSettings } from "@/lib/api/settings";

const LANGUAGES: { value: Locale; label: string; short: string }[] = [
  { value: "en", label: "English", short: "EN" },
  { value: "fr", label: "Français", short: "FR" },
  { value: "es", label: "Español", short: "ES" },
];

export default function LanguageSwitcher({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  const { locale, setLocale, t } = useTranslation();
  const auth = useContext(AuthContext) as {
    isLoggedIn?: boolean;
    hasOrg?: boolean | null;
    authUser?: { role?: string } | null;
  } | null;
  const isSuperAdmin = auth?.authUser?.role === "super_admin";

  const handleChange = (value: string) => {
    if (!isLocale(value)) return;
    setLocale(value);
    // Persist to the organization language column when signed in with an org.
    if (auth?.isLoggedIn && auth?.hasOrg && !isSuperAdmin) {
      updateSettings({ language: value }).catch(() => {
        // Local/cookie persistence already applied; backend sync is best-effort.
      });
    }
  };

  return (
    <label
      className={`inline-flex items-center gap-1.5 text-sm text-slate-600 ${className}`}
      title={t("settings.interfaceLanguage")}
    >
      <Globe size={16} aria-hidden="true" />
      <span className="sr-only">{t("settings.interfaceLanguage")}</span>
      <select
        aria-label={t("settings.interfaceLanguage")}
        value={locale}
        onChange={(e) => handleChange(e.target.value)}
        className="cursor-pointer rounded-md border border-slate-200 bg-white px-1.5 py-1 text-sm font-medium text-slate-700 outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        {LANGUAGES.map((lang) => (
          <option key={lang.value} value={lang.value}>
            {compact ? lang.short : lang.label}
          </option>
        ))}
      </select>
    </label>
  );
}
