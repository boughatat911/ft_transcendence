"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import { useEffect, useState } from "react";
import type { CostLine, FinancialSummary } from "@/types/accounting";
import { fetchCostSummary, fetchFinancialSummary } from "@/lib/expenseApi";
import { getToday } from "@/lib/expenseHelpers";
import { getDefaultPeriod, getMonthLabel, getPeriodOptions } from "@/lib/generalAccounting";
import FinancialView from "@/components/accounting/financial/FinancialView";
import { BouncingDots } from "@/components/loading-ui/bouncing-dots";

export default function FinancialLoader() {
  const { t, locale } = useTranslation();
  const [costLines, setCostLines] = useState<CostLine[]>([]);
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function loadExpenses() {
      try {
        const financialSummary = await fetchFinancialSummary();
        const costSummary = await fetchCostSummary();
        setSummary(financialSummary);
        setCostLines(costSummary.costLines);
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

  if (loadError !== "" || summary === null) {
    return <p className="text-[13px] text-red-600">{loadError}</p>;
  }

  const today = getToday();
  const payments = summary.payments;

  const monthlyCashOut = summary.monthlyCashOut.map((row) => ({ ...row, label: getMonthLabel(row.month, locale) }));

  const dates = [
    ...payments.map((payment) => payment.date),
    ...summary.receipts.map((receipt) => receipt.date),
    ...costLines.map((line) => line.date),
  ];
  const periodOptions = getPeriodOptions(dates, locale, t);

  return (
    <FinancialView
      debts={summary.debts}
      supplierDebts={summary.supplierDebts}
      payments={payments}
      receipts={summary.receipts}
      customersOwe={summary.customersOwe}
      monthlyCashOut={monthlyCashOut}
      costLines={costLines}
      periodOptions={periodOptions}
      defaultPeriod={getDefaultPeriod(periodOptions, today)}
    />
  );
}
