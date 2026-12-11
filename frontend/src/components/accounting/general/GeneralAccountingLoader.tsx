"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import { useEffect, useState } from "react";
import type { FixedAsset, JournalEntry, VatMonth } from "@/types/accounting";
import {
  fetchExpenseEntries,
  fetchFixedAssets,
  fetchOpeningEntries,
  fetchStockEntries,
  fetchTradeEntries,
  fetchVatEntries,
  fetchVatMonths,
} from "@/lib/expenseApi";
import { getToday } from "@/lib/expenseHelpers";
import { getDefaultPeriod, getPeriodOptions } from "@/lib/generalAccounting";
import GeneralAccountingView from "@/components/accounting/general/GeneralAccountingView";
import { BouncingDots } from "@/components/loading-ui/bouncing-dots";

export default function GeneralAccountingLoader() {
  const { t, locale } = useTranslation();
  const [fixedAssets, setFixedAssets] = useState<FixedAsset[]>([]);
  const [openingEntries, setOpeningEntries] = useState<JournalEntry[]>([]);
  const [stockEntries, setStockEntries] = useState<JournalEntry[]>([]);
  const [expenseEntries, setExpenseEntries] = useState<JournalEntry[]>([]);
  const [tradeEntries, setTradeEntries] = useState<JournalEntry[]>([]);
  const [vatEntries, setVatEntries] = useState<JournalEntry[]>([]);
  const [vatMonths, setVatMonths] = useState<VatMonth[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function loadExpenses() {
      try {
        const allOpeningEntries = await fetchOpeningEntries();
        const allStockEntries = await fetchStockEntries();
        const allExpenseEntries = await fetchExpenseEntries();
        const allTradeEntries = await fetchTradeEntries();
        const allVatEntries = await fetchVatEntries();
        const allVatMonths = await fetchVatMonths();
        const allFixedAssets = await fetchFixedAssets();
        setFixedAssets(allFixedAssets);
        setOpeningEntries(allOpeningEntries);
        setStockEntries(allStockEntries);
        setExpenseEntries(allExpenseEntries);
        setTradeEntries(allTradeEntries);
        setVatEntries(allVatEntries);
        setVatMonths(allVatMonths);
      } catch {
        setLoadError(t("acct.couldNotLoadExpenses"));
      } finally {
        setIsLoading(false);
      }
    }
    loadExpenses();
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-[200px] flex-col items-center justify-center rounded-[14px] border border-slate-200 bg-white p-12 shadow-card">
        <BouncingDots className="w-16 text-indigo-600" />
        <p className="mt-4 text-xs font-medium text-slate-400">{t("acct.loadingExpenses")}</p>
      </div>
    );
  }

  if (loadError !== "") {
    return <p className="text-[13px] text-red-600">{loadError}</p>;
  }

  const today = getToday();
  const entries = [...openingEntries, ...stockEntries, ...expenseEntries, ...tradeEntries, ...vatEntries];
  entries.sort((a, b) => a.date.localeCompare(b.date));
  const periodOptions = getPeriodOptions(entries.map((entry) => entry.date), locale, t);

  return (
    <GeneralAccountingView
      entries={entries}
      fixedAssets={fixedAssets}
      vatMonths={vatMonths}
      periodOptions={periodOptions}
      defaultPeriod={getDefaultPeriod(periodOptions, today)}
      currentYear={today.slice(0, 4)}
    />
  );
}
