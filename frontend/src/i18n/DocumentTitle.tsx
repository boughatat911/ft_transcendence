"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useTranslation } from "./TranslationContext";

// Browser tab title in the current language. Page metadata is static English,
// so the title is set again after each navigation and language change.
const TITLES: [prefix: string, key: string][] = [
  ["/accounting/general", "extra.titles.accountingGeneral"],
  ["/accounting/financial", "extra.titles.accountingFinancial"],
  ["/accounting/cost", "extra.titles.accountingCost"],
  ["/accounting/statements", "extra.titles.accountingStatements"],
  ["/accounting", "extra.titles.accounting"],
  ["/dashboard", "extra.titles.dashboard"],
  ["/inventory", "extra.titles.inventory"],
  ["/sales", "extra.titles.sales"],
  ["/caisse", "extra.titles.caisse"],
  ["/purchases", "extra.titles.purchases"],
  ["/expenses", "extra.titles.expenses"],
  ["/employees", "extra.titles.employees"],
  ["/ai-assistant", "extra.titles.aiAssistant"],
  ["/recentActivities", "extra.titles.recentActivities"],
  ["/settings", "extra.titles.settings"],
  ["/profile", "extra.titles.profile"],
  ["/otheprofile", "extra.titles.profile"],
  ["/help", "extra.titles.help"],
];

export default function DocumentTitle() {
  const pathname = usePathname();
  const { t, locale } = useTranslation();

  useEffect(() => {
    const match = TITLES.find(([prefix]) => pathname === prefix || pathname.startsWith(prefix + "/"));
    const app = t("extra.titles.app");
    const title = match ? `${t(match[1])} ${app}` : app;
    // Run after Next.js has applied the page metadata for this navigation.
    const id = window.setTimeout(() => {
      document.title = title;
    }, 0);
    return () => window.clearTimeout(id);
  }, [pathname, locale, t]);

  return null;
}
